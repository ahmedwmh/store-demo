/**
 * Wayl Webhook Handler
 * Receives and verifies webhook notifications from Wayl
 * Includes signature verification for security
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPaymentService } from '@/lib/payment/payment.service'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text()
    const headers = Object.fromEntries(request.headers.entries())

    // Get signature from headers
    const signature = headers['x-wayl-signature'] || headers['X-WAYL-SIGNATURE'] || null

    // Verify webhook
    const paymentService = getPaymentService()
    const verificationResult = await paymentService.verifyWebhook(body, signature, headers)

    if (!verificationResult.isValid) {
      console.error('Webhook verification failed:', verificationResult.error)
      return NextResponse.json(
        {
          success: false,
          error: verificationResult.error || 'Invalid webhook signature',
        },
        { status: 401 }
      )
    }

    if (!verificationResult.payload) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid webhook payload',
        },
        { status: 400 }
      )
    }

    // Process webhook
    const processResult = await paymentService.processWebhook(verificationResult.payload)

    if (!processResult.success) {
      console.error('Webhook processing failed:', processResult.error)
      return NextResponse.json(
        {
          success: false,
          error: processResult.error || 'Failed to process webhook',
        },
        { status: 500 }
      )
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Webhook processed successfully',
    })
  } catch (error: any) {
    console.error('Webhook handler error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Internal server error',
      },
      { status: 500 }
    )
  }
}

// Disable body parsing to get raw body for signature verification
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

