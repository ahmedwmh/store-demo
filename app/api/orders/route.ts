import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, requireAuth } from '@/lib/auth'
import { getCheckoutService } from '@/lib/checkout/checkout.service'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering because we use authentication (cookies) and searchParams
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'غير مصرح' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50) // Max 50 per page
    const skip = (page - 1) * limit

    const where: any = { userId: user.id }
    if (status) {
      where.status = status
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  nameAr: true,
                  images: {
                    orderBy: { order: 'asc' },
                    take: 1,
                    select: {
                      url: true,
                      alt: true,
                    },
                  },
                },
              },
              variant: {
                select: {
                  id: true,
                  name: true,
                  nameAr: true,
                },
              },
            },
          },
          address: {
            select: {
              id: true,
              fullName: true,
              city: true,
              country: true,
            },
          },
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: {
              id: true,
              status: true,
              method: true,
              amount: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الطلبات' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    let user
    try {
      user = await requireAuth()
    } catch (authError) {
      return NextResponse.json(
        { 
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لإتمام عملية الشراء',
          requiresAuth: true
        },
        { status: 401 }
      )
    }
    const body = await request.json()
    const { addressId, items, notes, fromCart } = body

    // Check if order contains physical products
    // Optimized: Use batch query instead of N queries
    let hasPhysicalProducts = false
    if (items && Array.isArray(items) && items.length > 0) {
      const productIds = Array.from(new Set(items.map(item => item.productId)))
      const physicalProducts = await prisma.product.findMany({
        where: {
          id: { in: productIds },
          type: 'PHYSICAL',
        },
        select: { id: true },
        take: 1, // We only need to know if at least one exists
      })
      hasPhysicalProducts = physicalProducts.length > 0
    } else if (fromCart) {
      // For cart orders, check all items
      const cartItems = await prisma.cartItem.findMany({
        where: { userId: user.id },
        include: { product: { select: { type: true } } },
      })
      hasPhysicalProducts = cartItems.some(item => item.product.type === 'PHYSICAL')
    }

    // Address is required only for physical products
    if (hasPhysicalProducts && !addressId) {
      return NextResponse.json(
        { error: 'عنوان الشحن مطلوب للمنتجات الفيزيائية' },
        { status: 400 }
      )
    }

    const checkoutService = getCheckoutService()
    let result

    // Check if order is from cart or direct purchase
    if (fromCart) {
      // Create order from cart
      result = await checkoutService.createOrderFromCart(
        user.id,
        addressId,
        notes
      )
    } else {
      // Direct purchase - validate items
      if (!items || !Array.isArray(items) || items.length === 0) {
        return NextResponse.json(
          { error: 'المنتجات مطلوبة' },
          { status: 400 }
        )
      }

      // Create order from items
      result = await checkoutService.createOrder({
        userId: user.id,
        addressId,
        items,
        notes,
      })
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'فشل إنشاء الطلب' },
        { status: 400 }
      )
    }

    // Return order with payment creation flag
    return NextResponse.json({ 
      order: result.order,
      requiresPayment: true,
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إنشاء الطلب' },
      { status: 500 }
    )
  }
}

