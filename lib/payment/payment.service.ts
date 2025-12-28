/**
 * Payment Service
 * Main service for handling payments
 * Abstracts payment gateway implementation
 */

import { prisma } from '@/lib/prisma'
import { WaylPaymentService } from './wayl.service'
import {
  IPaymentGateway,
  CreatePaymentRequest,
  PaymentResponse,
  WebhookPayload,
  VerifyWebhookResult,
} from './gateway.interface'
import { PaymentStatus, PaymentMethod } from '@prisma/client'

export type PaymentProvider = 'wayl' | 'stripe' | 'paypal' // Add more as needed

interface PaymentServiceConfig {
  provider: PaymentProvider
  wayl?: {
    apiKey: string
    apiUrl?: string
    webhookSecret: string
  }
  // Add other providers config here
}

export class PaymentService {
  private gateway: IPaymentGateway
  private provider: PaymentProvider

  constructor(config: PaymentServiceConfig) {
    this.provider = config.provider

    switch (config.provider) {
      case 'wayl':
        if (!config.wayl) {
          throw new Error('Wayl configuration is required')
        }
        this.gateway = new WaylPaymentService({
          apiKey: config.wayl.apiKey,
          apiUrl: config.wayl.apiUrl || 'https://api.thewayl.com',
          webhookSecret: config.wayl.webhookSecret,
        })
        break
      // Add other providers here
      default:
        throw new Error(`Unsupported payment provider: ${config.provider}`)
    }
  }

  /**
   * Create payment for an order
   */
  async createPayment(orderId: string): Promise<PaymentResponse> {
    // Get order with items
    // Optimized: Use select to fetch only needed fields
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        items: {
          select: {
            id: true,
            name: true,
            quantity: true,
            total: true,
            product: {
              select: {
                id: true,
                name: true,
                images: {
                  take: 1,
                  orderBy: { order: 'asc' },
                  select: {
                    url: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    })

    if (!order) {
      return {
        success: false,
        referenceId: orderId,
        error: 'Order not found',
      }
    }

    // Check if payment already exists
    const existingPayment = await prisma.payment.findFirst({
      where: {
        orderId,
        status: { in: ['PENDING', 'PAID'] },
      },
      orderBy: {
        createdAt: 'desc', // Get the most recent payment
      },
    })

    if (existingPayment && existingPayment.status === 'PAID') {
      return {
        success: false,
        referenceId: order.orderNumber,
        error: 'Order already paid',
      }
    }

    // If payment exists and is PENDING, try to extract payment URL from gatewayResponse
    if (existingPayment && existingPayment.status === 'PENDING' && existingPayment.gatewayResponse) {
      try {
        const gatewayResponse = JSON.parse(existingPayment.gatewayResponse)
        // Check if gateway response has a URL (Wayl format)
        if (gatewayResponse.url || gatewayResponse.data?.url) {
          return {
            success: true,
            paymentId: existingPayment.id,
            paymentUrl: gatewayResponse.url || gatewayResponse.data.url,
            referenceId: order.orderNumber,
            transactionId: existingPayment.transactionId || undefined,
            gatewayResponse: gatewayResponse,
          }
        }
      } catch (error) {
        // If parsing fails, continue to create new payment
        console.warn('Failed to parse existing payment gateway response:', error)
      }
    }

    // Prepare line items
    // Ensure label is at least 3 characters (Wayl requirement)
    const lineItems = order.items.map((item) => {
      const itemName = item.name || 'Order Item'
      const label = itemName.length >= 3 ? itemName : `${itemName}${' '.repeat(3 - itemName.length)}`.substring(0, 255)
      
      return {
        label: label.substring(0, 255), // Max 255 characters
        amount: Math.max(1, Math.round(Number(item.total))), // Minimum 1 IQD
        type: 'increase' as const,
        image: item.product.images[0]?.url || undefined,
      }
    })

    // Get base URL from environment
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Generate unique referenceId
    // If payment already exists, append timestamp to ensure uniqueness
    const referenceId = existingPayment && existingPayment.status === 'PENDING'
      ? `${order.orderNumber}-${Date.now()}`
      : order.orderNumber

    // Create payment request
    const paymentRequest: CreatePaymentRequest = {
      orderId: order.id,
      referenceId, // Use orderNumber as referenceId, or append timestamp if payment exists
      total: Number(order.total),
      currency: 'IQD',
      lineItems,
      webhookUrl: `${baseUrl}/api/payment/webhook/wayl`,
      redirectionUrl: `${baseUrl}/orders/${order.id}?payment=success`,
      customParameter: JSON.stringify({ orderId: order.id }),
    }

    // Create payment via gateway
    const paymentResponse = await this.gateway.createPayment(paymentRequest)

    if (!paymentResponse.success) {
      // If error is about duplicate referenceId and we have existing payment, return it
      if (
        (paymentResponse.error?.includes('unique') ||
          paymentResponse.error?.includes('already used') ||
          paymentResponse.error?.includes('ReferenceId')) &&
        existingPayment &&
        existingPayment.gatewayResponse
      ) {
        try {
          const gatewayResponse = JSON.parse(existingPayment.gatewayResponse)
          // Check if gateway response has a URL (Wayl format)
          if (gatewayResponse.url || gatewayResponse.data?.url) {
            console.log('Returning existing payment URL due to duplicate referenceId')
            return {
              success: true,
              paymentId: existingPayment.id,
              paymentUrl: gatewayResponse.url || gatewayResponse.data.url,
              referenceId: order.orderNumber,
              transactionId: existingPayment.transactionId || undefined,
              gatewayResponse: gatewayResponse,
            }
          }
        } catch (error) {
          // If parsing fails, continue to return the error
          console.warn('Failed to parse existing payment gateway response:', error)
        }
      }
      return paymentResponse
    }

    // Create or update payment record
    const payment = await prisma.payment.upsert({
      where: {
        id: existingPayment?.id || 'temp-id',
      },
      create: {
        orderId: order.id,
        amount: order.total,
        method: this.getPaymentMethod(),
        status: 'PENDING',
        transactionId: paymentResponse.transactionId || paymentResponse.paymentId,
        gatewayResponse: JSON.stringify(paymentResponse.gatewayResponse),
      },
      update: {
        transactionId: paymentResponse.transactionId || paymentResponse.paymentId,
        gatewayResponse: JSON.stringify(paymentResponse.gatewayResponse),
        status: 'PENDING',
      },
    })

    return {
      ...paymentResponse,
      paymentId: payment.id,
    }
  }

  /**
   * Verify and process webhook
   */
  async verifyWebhook(
    body: string,
    signature: string | null,
    headers: Record<string, string>
  ): Promise<VerifyWebhookResult> {
    return this.gateway.verifyWebhook(body, signature, headers)
  }

  /**
   * Process webhook and update order/payment status
   */
  async processWebhook(payload: WebhookPayload): Promise<{ success: boolean; error?: string }> {
    try {
      // Find order by referenceId (orderNumber)
      const order = await prisma.order.findUnique({
        where: { orderNumber: payload.referenceId },
        include: { payments: true },
      })

      if (!order) {
        return {
          success: false,
          error: `Order not found: ${payload.referenceId}`,
        }
      }

      // Find or create payment
      const payment = await prisma.payment.findFirst({
        where: {
          orderId: order.id,
          transactionId: payload.paymentId,
        },
      })

      if (!payment) {
        return {
          success: false,
          error: `Payment not found for order: ${payload.referenceId}`,
        }
      }

      // Update payment status based on webhook status
      const paymentStatus = this.mapWaylStatusToPaymentStatus(payload.status)

      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: paymentStatus,
          paidAt: paymentStatus === 'PAID' ? new Date() : null,
          gatewayResponse: JSON.stringify(payload),
        },
      })

      // Update order status if payment is completed
      if (paymentStatus === 'PAID') {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: 'PROCESSING',
          },
        })

        // Create downloads for digital products
        await this.createDownloadsForOrder(order.id)
      }

      return { success: true }
    } catch (error: any) {
      console.error('Webhook processing error:', error)
      return {
        success: false,
        error: error.message || 'Failed to process webhook',
      }
    }
  }

  /**
   * Get payment method enum value
   */
  private getPaymentMethod(): PaymentMethod {
    switch (this.provider) {
      case 'wayl':
        return 'WALLET'
      default:
        return 'OTHER'
    }
  }

  /**
   * Map Wayl status to PaymentStatus
   */
  private mapWaylStatusToPaymentStatus(waylStatus: string): PaymentStatus {
    const statusMap: Record<string, PaymentStatus> = {
      Created: 'PENDING',
      Pending: 'PENDING',
      Processing: 'PENDING',
      Complete: 'PAID',
      Completed: 'PAID',
      Paid: 'PAID',
      Failed: 'FAILED',
      Cancelled: 'FAILED',
      Refunded: 'REFUNDED',
    }

    return statusMap[waylStatus] || 'PENDING'
  }

  /**
   * Create download records for digital products in order
   */
  private async createDownloadsForOrder(orderId: string): Promise<void> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                files: true,
              },
            },
          },
        },
        user: true,
      },
    })

    if (!order) return

    for (const item of order.items) {
      if (item.product.type === 'DIGITAL' && item.product.files.length > 0) {
        for (const file of item.product.files) {
          // Check if download already exists
          const existingDownload = await prisma.download.findFirst({
            where: {
              userId: order.userId,
              fileId: file.id,
              orderId: order.id,
            },
          })

          if (!existingDownload) {
            await prisma.download.create({
              data: {
                userId: order.userId,
                fileId: file.id,
                orderId: order.id,
                downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
                expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
              },
            })
          }
        }
      }
    }
  }
}

/**
 * Get payment service instance
 */
export function getPaymentService(): PaymentService {
  const waylApiKey = process.env.WAYL_API
  const waylWebhookSecret = process.env.WAYL_WEBHOOK_SECRET || waylApiKey

  if (!waylApiKey) {
    throw new Error('WAYL_API environment variable is required')
  }

  if (!waylWebhookSecret) {
    throw new Error('WAYL_WEBHOOK_SECRET environment variable is required')
  }

  return new PaymentService({
    provider: 'wayl',
    wayl: {
      apiKey: waylApiKey,
      apiUrl: process.env.WAYL_API_URL,
      webhookSecret: waylWebhookSecret,
    },
  })
}

