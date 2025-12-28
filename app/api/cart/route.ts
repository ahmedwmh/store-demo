import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { 
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لعرض السلة',
          requiresAuth: true
        },
        { status: 401 }
      )
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: {
          include: {
            images: {
              orderBy: { order: 'asc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ items: cartItems })
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب السلة' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { 
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لإضافة المنتجات إلى السلة',
          requiresAuth: true
        },
        { status: 401 }
      )
    }

    const { productId, variantId, quantity = 1 } = await request.json()

    if (!productId) {
      return NextResponse.json(
        { error: 'معرف المنتج مطلوب' },
        { status: 400 }
      )
    }

    // Check if product exists and is active
    const product = await prisma.product.findUnique({
      where: { id: productId },
    })

    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: 'المنتج غير موجود' },
        { status: 404 }
      )
    }

    // Check variant if provided
    if (variantId) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: variantId },
      })
      if (!variant || !variant.isActive) {
        return NextResponse.json(
          { error: 'الخيار غير موجود' },
          { status: 404 }
        )
      }
    }

    // Upsert cart item
    const cartItem = await prisma.cartItem.upsert({
      where: {
        userId_productId_variantId: {
          userId: user.id,
          productId,
          variantId: variantId || null,
        },
      },
      update: {
        quantity: {
          increment: quantity,
        },
      },
      create: {
        userId: user.id,
        productId,
        variantId: variantId || null,
        quantity,
      },
      include: {
        product: {
          include: {
            images: {
              orderBy: { order: 'asc' },
              take: 1,
            },
          },
        },
      },
    })

    return NextResponse.json({ item: cartItem })
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إضافة المنتج إلى السلة' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { 
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لحذف العناصر من السلة',
          requiresAuth: true
        },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get('itemId')

    if (!itemId) {
      return NextResponse.json(
        { error: 'معرف العنصر مطلوب' },
        { status: 400 }
      )
    }

    await prisma.cartItem.delete({
      where: {
        id: itemId,
        userId: user.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing from cart:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في حذف العنصر من السلة' },
      { status: 500 }
    )
  }
}


