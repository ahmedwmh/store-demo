import { NextRequest, NextResponse } from 'next/server'
import { verifyUserPassword, sendOTP, verifyOTP, setUserSession } from '@/lib/auth'
import { validatePassword, validateOTP } from '@/lib/auth-validation'
import { getCountryByCode } from '@/lib/countries'

/**
 * Login user
 * POST /api/auth/login
 * Body: { phone: string (E.164 format), password: string, otp?: string, countryCode?: string }
 * 
 * Flow:
 * 1. User enters phone and password
 * 2. Verify password
 * 3. Send OTP for verification
 * 4. User enters OTP
 * 5. Verify OTP and login
 * 
 * Supports international phone numbers
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone, password, otp, countryCode } = body

    // Basic phone validation (should be in E.164 format)
    if (!phone || typeof phone !== 'string' || phone.trim() === '') {
      return NextResponse.json(
        { success: false, message: 'رقم الهاتف مطلوب' },
        { status: 400 }
      )
    }

    // Ensure phone is in E.164 format (starts with +)
    let normalizedPhone = phone.trim()
    if (!normalizedPhone.startsWith('+')) {
      // If countryCode is provided, add the dial code
      if (countryCode) {
        const country = getCountryByCode(countryCode)
        if (country) {
          const dialCodeDigits = country.dialCode.replace(/\D/g, '')
          normalizedPhone = `+${dialCodeDigits}${normalizedPhone.replace(/\D/g, '')}`
        } else {
          normalizedPhone = `+${normalizedPhone.replace(/\D/g, '')}`
        }
      } else {
        normalizedPhone = `+${normalizedPhone.replace(/\D/g, '')}`
      }
    }

    // If OTP is provided, verify it and complete login
    if (otp) {
      const otpValidation = validateOTP(otp || '')
      if (!otpValidation.valid) {
        return NextResponse.json(
          { 
            success: false, 
            message: otpValidation.errors[0]?.message || 'رمز التحقق غير صحيح' 
          },
          { status: 400 }
        )
      }

      // Verify OTP (use normalized phone)
      const otpResult = await verifyOTP(normalizedPhone, otp)
      if (!otpResult.success || !otpResult.user) {
        return NextResponse.json(
          { success: false, message: 'رمز التحقق غير صحيح أو منتهي الصلاحية' },
          { status: 400 }
        )
      }

      // Set session and return user
      await setUserSession(otpResult.user.id)
      return NextResponse.json({
        success: true,
        user: otpResult.user,
      })
    }

    // If no OTP, verify password first
    if (!password) {
      return NextResponse.json(
        { success: false, message: 'كلمة المرور مطلوبة' },
        { status: 400 }
      )
    }

    const passwordValidation = validatePassword(password || '')
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { 
          success: false, 
          message: passwordValidation.errors[0]?.message || 'كلمة المرور غير صحيحة' 
        },
        { status: 400 }
      )
    }

    // Verify password (use normalized phone)
    const passwordResult = await verifyUserPassword(normalizedPhone, password)
    if (!passwordResult.success || !passwordResult.user) {
      return NextResponse.json(
        { success: false, message: 'رقم الهاتف أو كلمة المرور غير صحيحة' },
        { status: 400 }
      )
    }

    // Password is correct, send OTP for verification (use normalized phone)
    const otpResult = await sendOTP(normalizedPhone)
    if (!otpResult.success) {
      return NextResponse.json(
        { success: false, message: 'فشل إرسال رمز التحقق. يرجى المحاولة مرة أخرى' },
        { status: 500 }
      )
    }

    // Return success with message that OTP was sent
    return NextResponse.json({
      success: true,
      message: 'تم إرسال رمز التحقق. يرجى إدخال الرمز لإكمال تسجيل الدخول',
      requiresOTP: true,
    })
  } catch (error) {
    console.error('Error in login API:', error)
    return NextResponse.json(
      { success: false, message: 'حدث خطأ في الخادم' },
      { status: 500 }
    )
  }
}

