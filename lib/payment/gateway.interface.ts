/**
 * Payment Gateway Interface
 * Defines the contract for all payment gateways
 * This allows easy switching between different payment providers
 */

export interface PaymentGatewayConfig {
  apiKey: string
  apiUrl: string
  webhookSecret: string
  [key: string]: string | undefined
}

export interface CreatePaymentRequest {
  orderId: string
  referenceId: string
  total: number
  currency: string
  lineItems: PaymentLineItem[]
  webhookUrl: string
  redirectionUrl: string
  customParameter?: string
}

export interface PaymentLineItem {
  label: string
  amount: number
  type: 'increase' | 'decrease'
  image?: string
}

export interface PaymentResponse {
  success: boolean
  paymentId?: string
  paymentUrl?: string
  referenceId: string
  transactionId?: string
  gatewayResponse?: any
  error?: string
}

export interface WebhookPayload {
  referenceId: string
  paymentId: string
  status: string
  amount: string
  currency: string
  [key: string]: any
}

export interface VerifyWebhookResult {
  isValid: boolean
  payload?: WebhookPayload
  error?: string
}

/**
 * Payment Gateway Interface
 * All payment gateways must implement this interface
 */
export interface IPaymentGateway {
  /**
   * Create a payment link/transaction
   */
  createPayment(request: CreatePaymentRequest): Promise<PaymentResponse>

  /**
   * Verify webhook signature and extract payload
   */
  verifyWebhook(
    body: string,
    signature: string | null,
    headers: Record<string, string>
  ): Promise<VerifyWebhookResult>

  /**
   * Get payment status
   */
  getPaymentStatus(referenceId: string): Promise<PaymentResponse>
}

