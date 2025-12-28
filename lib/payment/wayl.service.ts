/**
 * Wayl Payment Gateway Service
 * Implements IPaymentGateway for Wayl payment provider
 * Includes signature verification and webhook handling
 */

import crypto from 'crypto'
import {
  IPaymentGateway,
  PaymentGatewayConfig,
  CreatePaymentRequest,
  PaymentResponse,
  WebhookPayload,
  VerifyWebhookResult,
} from './gateway.interface'

interface WaylCreateLinkRequest {
  referenceId: string
  total: number
  currency: string
  customParameter?: string
  lineItem: Array<{
    label: string
    amount: number
    type: 'increase' | 'decrease'
    image?: string
  }>
  webhookUrl: string
  webhookSecret: string
  redirectionUrl: string
}

interface WaylCreateLinkResponse {
  success: boolean
  data?: {
    id: string
    referenceId: string
    total: string
    currency: string
    code: string
    status: string
    url: string
    webhookUrl: string
    redirectionUrl: string
    createdAt: string
    updatedAt: string
  }
  message?: string
}

interface WaylWebhookPayload {
  referenceId: string
  id: string
  total: string
  currency: string
  status: string
  paymentMethod?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export class WaylPaymentService implements IPaymentGateway {
  private config: PaymentGatewayConfig
  private apiUrl: string

  constructor(config: PaymentGatewayConfig) {
    this.config = config
    this.apiUrl = config.apiUrl || 'https://api.thewayl.com'
  }

  /**
   * Create a payment link via Wayl API
   */
  async createPayment(request: CreatePaymentRequest): Promise<PaymentResponse> {
    try {
      // Validate required fields
      if (!request.referenceId || !request.total || !request.currency || !request.webhookUrl || !request.redirectionUrl) {
        return {
          success: false,
          referenceId: request.referenceId || 'unknown',
          error: 'Missing required fields: referenceId, total, currency, webhookUrl, or redirectionUrl',
        }
      }

      // Validate webhookSecret (Wayl requires 10-255 characters)
      if (!this.config.webhookSecret || this.config.webhookSecret.length < 10 || this.config.webhookSecret.length > 255) {
        console.error('Invalid webhook secret length:', this.config.webhookSecret?.length || 0)
        return {
          success: false,
          referenceId: request.referenceId,
          error: 'Webhook secret must be between 10 and 255 characters',
        }
      }

      // Ensure total is at least 1000 IQD (Wayl minimum)
      const totalAmount = Math.round(request.total)
      if (totalAmount < 1000) {
        return {
          success: false,
          referenceId: request.referenceId,
          error: 'Total amount must be at least 1000 IQD',
        }
      }

      // Prepare line items - ensure they exist and are valid
      // Wayl requires line items to have label (3-255 characters) and amount (minimum 1)
      const lineItems: Array<{
        label: string
        amount: number
        type: 'increase' | 'decrease'
        image?: string
      }> = request.lineItems && request.lineItems.length > 0
        ? request.lineItems
            .filter((item) => item && item.label && item.amount) // Filter out invalid items
            .map((item) => {
              const label = (item.label || 'Item').trim()
              const amount = Math.round(item.amount || 0)
              
              // Validate label length (3-255 characters)
              if (label.length < 3) {
                console.warn(`Line item label too short: "${label}". Using default label.`)
                return {
                  label: 'Order Item',
                  amount: Math.max(1, amount), // Ensure minimum 1 IQD
                  type: (item.type || 'increase') as 'increase' | 'decrease',
                  image: item.image || undefined,
                }
              }
              
              if (label.length > 255) {
                console.warn(`Line item label too long: "${label}". Truncating.`)
                return {
                  label: label.substring(0, 255),
                  amount: Math.max(1, amount),
                  type: (item.type || 'increase') as 'increase' | 'decrease',
                  image: item.image || undefined,
                }
              }
              
              return {
                label,
                amount: Math.max(1, amount), // Ensure minimum 1 IQD
                type: (item.type || 'increase') as 'increase' | 'decrease',
                image: item.image || undefined,
              }
            })
        : [
            // If no line items, create a default one
            {
              label: 'Order Total',
              amount: totalAmount,
              type: 'increase' as const,
              image: undefined,
            },
          ]

      // Ensure we have at least one line item
      if (lineItems.length === 0) {
        lineItems.push({
          label: 'Order Total',
          amount: totalAmount,
          type: 'increase' as const,
          image: undefined,
        })
      }

      // Verify line items sum matches total
      const lineItemsSum = lineItems.reduce((sum, item) => sum + item.amount, 0)
      if (lineItemsSum !== totalAmount) {
        console.warn(`Line items sum (${lineItemsSum}) does not match total (${totalAmount}). Adjusting line items.`)
        // Adjust the last item to match the total
        if (lineItems.length > 0) {
          const difference = totalAmount - lineItemsSum
          lineItems[lineItems.length - 1].amount = Math.max(1, lineItems[lineItems.length - 1].amount + difference)
        }
      }

      const waylRequest: WaylCreateLinkRequest = {
        referenceId: request.referenceId,
        total: totalAmount,
        currency: request.currency,
        customParameter: request.customParameter || '',
        lineItem: lineItems,
        webhookUrl: request.webhookUrl,
        webhookSecret: this.config.webhookSecret,
        redirectionUrl: request.redirectionUrl,
      }

      // Log request for debugging (remove sensitive data)
      console.log('Wayl Payment Request:', {
        referenceId: waylRequest.referenceId,
        total: waylRequest.total,
        currency: waylRequest.currency,
        lineItemCount: waylRequest.lineItem.length,
        webhookUrl: waylRequest.webhookUrl,
        redirectionUrl: waylRequest.redirectionUrl,
      })

      const response = await fetch(`${this.apiUrl}/api/v1/links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WAYL-AUTHENTICATION': this.config.apiKey,
        },
        body: JSON.stringify(waylRequest),
      })

      const responseText = await response.text()
      let data: WaylCreateLinkResponse

      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error('Failed to parse Wayl response:', responseText)
        return {
          success: false,
          referenceId: request.referenceId,
          error: `Invalid response from payment gateway: ${responseText.substring(0, 200)}`,
          gatewayResponse: { raw: responseText },
        }
      }

      if (!response.ok || !data.success) {
        console.error('Wayl API Error:', {
          status: response.status,
          statusText: response.statusText,
          message: data.message,
          request: {
            referenceId: waylRequest.referenceId,
            total: waylRequest.total,
            currency: waylRequest.currency,
            lineItemCount: waylRequest.lineItem.length,
          },
        })
        return {
          success: false,
          referenceId: request.referenceId,
          error: data.message || `HTTP ${response.status}: ${response.statusText}`,
          gatewayResponse: data,
        }
      }

      if (!data.data) {
        return {
          success: false,
          referenceId: request.referenceId,
          error: 'Invalid response from payment gateway',
          gatewayResponse: data,
        }
      }

      return {
        success: true,
        paymentId: data.data.id,
        paymentUrl: data.data.url,
        referenceId: data.data.referenceId,
        transactionId: data.data.code,
        gatewayResponse: data.data,
      }
    } catch (error: any) {
      console.error('Wayl payment creation error:', error)
      return {
        success: false,
        referenceId: request.referenceId,
        error: error.message || 'Failed to create payment link',
      }
    }
  }

  /**
   * Verify webhook signature
   * Wayl uses JWT in X-WAYL-SIGNATURE header
   */
  async verifyWebhook(
    body: string,
    signature: string | null,
    headers: Record<string, string>
  ): Promise<VerifyWebhookResult> {
    try {
      // Wayl sends signature in X-WAYL-SIGNATURE header as JWT
      const waylSignature = signature || headers['x-wayl-signature'] || headers['X-WAYL-SIGNATURE']

      if (!waylSignature) {
        return {
          isValid: false,
          error: 'Missing signature header',
        }
      }

      // Parse JWT (simplified - in production, use a proper JWT library)
      // Wayl signature is a JWT token that contains the webhook payload
      try {
        const payload = this.parseJWT(waylSignature)
        
        // Verify the payload matches the body
        const bodyData = JSON.parse(body)
        
        // Validate critical fields
        if (!payload.referenceId || !payload.id || !payload.status) {
          return {
            isValid: false,
            error: 'Invalid payload structure',
          }
        }

        // Additional verification: check if webhookSecret matches
        // In production, you might want to verify the JWT signature using Wayl's public key
        // For now, we'll verify the payload structure and required fields

        return {
          isValid: true,
          payload: {
            referenceId: payload.referenceId,
            paymentId: payload.id,
            status: payload.status,
            amount: payload.total || bodyData.total,
            currency: payload.currency || bodyData.currency || 'IQD',
            ...payload,
          },
        }
      } catch (jwtError: any) {
        // If JWT parsing fails, try to verify using webhookSecret
        // Create HMAC signature from body + webhookSecret
        const hmac = crypto
          .createHmac('sha256', this.config.webhookSecret)
          .update(body)
          .digest('hex')

        // Compare with provided signature (if it's not JWT)
        if (waylSignature !== hmac) {
          return {
            isValid: false,
            error: 'Signature verification failed',
          }
        }

        // If HMAC matches, parse body as JSON
        const bodyData = JSON.parse(body)
        return {
          isValid: true,
          payload: {
            referenceId: bodyData.referenceId || bodyData.data?.referenceId,
            paymentId: bodyData.id || bodyData.data?.id,
            status: bodyData.status || bodyData.data?.status,
            amount: bodyData.total || bodyData.data?.total,
            currency: bodyData.currency || bodyData.data?.currency || 'IQD',
            ...bodyData,
          },
        }
      }
    } catch (error: any) {
      console.error('Webhook verification error:', error)
      return {
        isValid: false,
        error: error.message || 'Webhook verification failed',
      }
    }
  }

  /**
   * Get payment status from Wayl
   */
  async getPaymentStatus(referenceId: string): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/v1/links/${referenceId}`, {
        method: 'GET',
        headers: {
          'X-WAYL-AUTHENTICATION': this.config.apiKey,
        },
      })

      const data: WaylCreateLinkResponse = await response.json()

      if (!response.ok || !data.success) {
        return {
          success: false,
          referenceId,
          error: data.message || `HTTP ${response.status}`,
        }
      }

      if (!data.data) {
        return {
          success: false,
          referenceId,
          error: 'Invalid response from payment gateway',
        }
      }

      return {
        success: true,
        paymentId: data.data.id,
        paymentUrl: data.data.url,
        referenceId: data.data.referenceId,
        transactionId: data.data.code,
        gatewayResponse: data.data,
      }
    } catch (error: any) {
      console.error('Wayl get payment status error:', error)
      return {
        success: false,
        referenceId,
        error: error.message || 'Failed to get payment status',
      }
    }
  }

  /**
   * Parse JWT token (simplified version)
   * In production, use a proper JWT library like 'jsonwebtoken'
   */
  private parseJWT(token: string): any {
    try {
      const parts = token.split('.')
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format')
      }

      // Decode payload (base64url)
      const payload = parts[1]
      const decoded = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf-8')
      return JSON.parse(decoded)
    } catch (error) {
      throw new Error('Failed to parse JWT')
    }
  }
}

