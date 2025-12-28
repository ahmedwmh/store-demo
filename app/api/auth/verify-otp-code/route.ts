import { NextRequest, NextResponse } from 'next/server'
import { verifyOTPCode } from '@/lib/auth'
import { validateOTP } from '@/lib/auth-validation'

/**
 * Verify OTP code only (without creating user)
 * Used in registration flow before password step
 * POST /api/auth/verify-otp-code
 * Body: { phone: string (E.164 format), code: string }
 * 
 * Supports international phone numbers
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone, code } = body

    // Basic phone validation (should be in E.164 format)
    if (!phone || typeof phone !== 'string') {
      return NextResponse.json(
        { success: false, message: 'رقم الهاتف مطلوب' },
        { status: 400 }
      )
    }

    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone.length < 7 || cleanPhone.length > 15) {
      return NextResponse.json(
        { success: false, message: 'رقم الهاتف غير صحيح' },
        { status: 400 }
      )
    }

    const otpValidation = validateOTP(code || '')
    if (!otpValidation.valid) {
      return NextResponse.json(
        { 
          success: false, 
          message: otpValidation.errors[0]?.message || 'رمز التحقق غير صحيح' 
        },
        { status: 400 }
      )
    }

    const result = await verifyOTPCode(phone, code)

    if (result.success) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json(
        { success: false, message: 'رمز التحقق غير صحيح أو منتهي الصلاحية' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error in verify-otp-code API:', error)
    return NextResponse.json(
      { success: false, message: 'حدث خطأ في الخادم' },
      { status: 500 }
    )
  }
}

