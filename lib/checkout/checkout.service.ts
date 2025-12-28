/**
 * Checkout Service
 * Handles order creation and checkout flow
 * Supports both cart-based and direct purchase
 */

import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'
import { OrderStatus } from '@prisma/client'

export interface CheckoutItem {
  productId: string
  variantId?: string | null
  quantity: number
}

export interface CreateOrderRequest {
  userId: string
  addressId?: string | null // Optional for digital products
  items: CheckoutItem[]
  notes?: string
}

export interface CreateOrderResult {
  success: boolean
  order?: any
  error?: string
}

/**
 * Checkout Service
 * Handles order creation from cart or direct purchase
 */
export class CheckoutService {
  /**
   * Check if order contains physical products
   * Optimized: Uses single query instead of N queries
   */
  private async hasPhysicalProducts(items: CheckoutItem[]): Promise<boolean> {
    if (items.length === 0) return false
    
    // Get all unique product IDs
    const productIds = Array.from(new Set(items.map(item => item.productId)))
    
    // Single query to check all products
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        type: 'PHYSICAL',
      },
      select: { id: true },
      take: 1, // We only need to know if at least one exists
    })
    
    return products.length > 0
  }

  /**
   * Create order from items
   * Can be used for both cart checkout and direct purchase
   */
  async createOrder(request: CreateOrderRequest): Promise<CreateOrderResult> {
    try {
      const { userId, addressId, items, notes } = request

      // Check if order contains physical products
      const hasPhysicalProducts = await this.hasPhysicalProducts(items)
      
      // For physical products, address is required
      if (hasPhysicalProducts) {
        if (!addressId) {
          return {
            success: false,
            error: 'عنوان الشحن مطلوب للمنتجات الفيزيائية',
          }
        }

        // Validate address belongs to user
        const address = await prisma.address.findFirst({
          where: {
            id: addressId,
            userId: userId,
          },
        })

        if (!address) {
          return {
            success: false,
            error: 'العنوان غير موجود',
          }
        }
      } else {
        // For digital products, try to get a default address if available, but don't require it
        if (!addressId) {
          // Try to get user's first address as fallback
          const defaultAddress = await prisma.address.findFirst({
            where: { userId },
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
          })
          if (defaultAddress) {
            // Use default address if available, but it's not required for digital products
            // We'll pass null and handle it in the order creation
          }
        } else {
          // Validate address if provided
          const address = await prisma.address.findFirst({
            where: {
              id: addressId,
              userId: userId,
            },
          })
          if (!address) {
            return {
              success: false,
              error: 'العنوان غير موجود',
            }
          }
        }
      }

      // Validate and calculate totals
      // Optimized: Fetch all products and variants in batch queries
      const productIds = Array.from(new Set(items.map(item => item.productId)))
      const variantIds = items.map(item => item.variantId).filter(Boolean) as string[]
      
      const [products, variants] = await Promise.all([
        prisma.product.findMany({
          where: { id: { in: productIds } },
          select: {
            id: true,
            name: true,
            nameAr: true,
            price: true,
            stock: true,
            type: true,
            isActive: true,
            trackInventory: true,
          },
        }),
        variantIds.length > 0
          ? prisma.productVariant.findMany({
              where: { id: { in: variantIds } },
              select: {
                id: true,
                productId: true,
                name: true,
                nameAr: true,
                price: true,
                stock: true,
                isActive: true,
              },
            })
          : Promise.resolve([]),
      ])

      // Create maps for quick lookup
      const productMap = new Map(products.map(p => [p.id, p]))
      const variantMap = new Map(variants.map(v => [v.id, v]))

      let subtotal = 0
      const orderItems = []

      for (const item of items) {
        const product = productMap.get(item.productId)

        if (!product || !product.isActive) {
          return {
            success: false,
            error: `المنتج ${item.productId} غير موجود أو غير نشط`,
          }
        }

        let price = Number(product.price)
        let variant = null

        if (item.variantId) {
          variant = variantMap.get(item.variantId)
          if (!variant || !variant.isActive || variant.productId !== product.id) {
            return {
              success: false,
              error: 'الخيار المحدد غير موجود',
            }
          }
          price = Number(variant.price)
        }

        // Check stock for physical products
        if (product.type === 'PHYSICAL' && product.trackInventory) {
          const stock = variant ? variant.stock : product.stock
          if (stock < item.quantity) {
            return {
              success: false,
              error: `المخزون غير كافي للمنتج ${product.nameAr || product.name}. المتوفر: ${stock}`,
            }
          }
        }

        const itemTotal = price * item.quantity
        subtotal += itemTotal

        orderItems.push({
          productId: product.id,
          variantId: item.variantId || null,
          name: variant ? (variant.nameAr || variant.name) : (product.nameAr || product.name),
          price,
          quantity: item.quantity,
          total: itemTotal,
        })
      }

      if (orderItems.length === 0) {
        return {
          success: false,
          error: 'لا توجد منتجات في الطلب',
        }
      }

      // Calculate totals
      const shipping = 0 // TODO: Calculate shipping based on address
      const tax = subtotal * 0.15 // 15% VAT (adjust as needed)
      const total = subtotal + shipping + tax

      // For digital products without address, we need to create a minimal address or use a default
      // Since addressId is required in schema, we'll create a virtual address for digital products
      let finalAddressId = addressId
      
      if (!finalAddressId && !hasPhysicalProducts) {
        // For digital products, get or create a default address
        let defaultAddress = await prisma.address.findFirst({
          where: { userId },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        })
        
        if (!defaultAddress) {
          // Create a minimal address for digital products
          const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { name: true, phone: true },
          })
          
          defaultAddress = await prisma.address.create({
            data: {
              userId,
              fullName: user?.name || 'مستخدم',
              phone: user?.phone || '',
              country: 'العراق',
              city: 'رقمي',
              street: 'منتج رقمي - لا يتطلب شحن',
              isDefault: false,
            },
          })
        }
        
        finalAddressId = defaultAddress.id
      }

      // Create order
      const order = await prisma.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: userId,
          addressId: finalAddressId!,
          subtotal,
          shipping,
          tax,
          total,
          notes: notes || null,
          status: OrderStatus.PENDING,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    orderBy: { order: 'asc' },
                    take: 1,
                  },
                },
              },
              variant: true,
            },
          },
          address: true,
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      })

      // Update stock for physical products
      // Optimized: Batch updates using Promise.all
      const stockUpdates = []
      for (const item of items) {
        const product = productMap.get(item.productId)
        
        if (product && product.type === 'PHYSICAL' && product.trackInventory) {
          if (item.variantId) {
            stockUpdates.push(
              prisma.productVariant.update({
                where: { id: item.variantId },
                data: {
                  stock: {
                    decrement: item.quantity,
                  },
                },
              })
            )
          } else {
            stockUpdates.push(
              prisma.product.update({
                where: { id: product.id },
                data: {
                  stock: {
                    decrement: item.quantity,
                  },
                },
              })
            )
          }
        }
      }
      
      if (stockUpdates.length > 0) {
        await Promise.all(stockUpdates)
      }

      return {
        success: true,
        order,
      }
    } catch (error: any) {
      console.error('Checkout service error:', error)
      return {
        success: false,
        error: error.message || 'حدث خطأ في إنشاء الطلب',
      }
    }
  }

  /**
   * Create order from cart
   * Clears cart after successful order creation
   */
  async createOrderFromCart(
    userId: string,
    addressId: string,
    notes?: string
  ): Promise<CreateOrderResult> {
    // Get cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: true,
        variant: true,
      },
    })

    if (cartItems.length === 0) {
      return {
        success: false,
        error: 'السلة فارغة',
      }
    }

    // Convert cart items to checkout items
    const items: CheckoutItem[] = cartItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }))

    // Create order
    const result = await this.createOrder({
      userId,
      addressId,
      items,
      notes,
    })

    // Clear cart if order created successfully
    if (result.success) {
      await prisma.cartItem.deleteMany({
        where: { userId },
      })
    }

    return result
  }

  /**
   * Create order for direct purchase (single product)
   * Does not require cart
   */
  async createDirectPurchaseOrder(
    userId: string,
    addressId: string,
    productId: string,
    variantId: string | null | undefined,
    quantity: number = 1,
    notes?: string
  ): Promise<CreateOrderResult> {
    const items: CheckoutItem[] = [
      {
        productId,
        variantId: variantId || null,
        quantity,
      },
    ]

    return this.createOrder({
      userId,
      addressId,
      items,
      notes,
    })
  }
}

/**
 * Get checkout service instance
 */
export function getCheckoutService(): CheckoutService {
  return new CheckoutService()
}

