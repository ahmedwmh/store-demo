/**
 * Create Payment Route
 * Creates a payment link for an order
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPaymentService } from '@/lib/payment/payment.service'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    let user
    try {
      user = await requireAuth()
    } catch (authError) {
      return NextResponse.json(
        { 
          success: false,
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لإتمام عملية الدفع',
          requiresAuth: true
        },
        { status: 401 }
      )
    }
    const { orderId } = await request.json()

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      )
    }

    // Verify order belongs to user
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
    })

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    // Check if order already has a paid payment
    const paidPayment = await prisma.payment.findFirst({
      where: {
        orderId: order.id,
        status: 'PAID',
      },
    })

    if (paidPayment) {
      return NextResponse.json(
        { success: false, error: 'Order already paid' },
        { status: 400 }
      )
    }

    // Create payment
    const paymentService = getPaymentService()
    const paymentResponse = await paymentService.createPayment(orderId)

    if (!paymentResponse.success) {
      return NextResponse.json(
        {
          success: false,
          error: paymentResponse.error || 'Failed to create payment',
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      paymentUrl: paymentResponse.paymentUrl,
      paymentId: paymentResponse.paymentId,
      referenceId: paymentResponse.referenceId,
    })
  } catch (error: any) {
    console.error('Create payment error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create payment',
      },
      { status: 500 }
    )
  }
}

