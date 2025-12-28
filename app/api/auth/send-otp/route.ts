import { NextRequest, NextResponse } from 'next/server'
import { sendOTP } from '@/lib/auth'
import { COUNTRIES, getCountryByCode } from '@/lib/countries'
import { validatePhone } from '@/lib/auth-validation'

/**
 * Send OTP via WhatsApp
 * POST /api/auth/send-otp
 * Body: { phone: string (E.164 format), countryCode?: string }
 * 
 * Supports international phone numbers
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone, countryCode } = body

    // Phone should be in E.164 format (e.g., +966501234567)
    // If countryCode is provided, validate the phone number part
    if (countryCode) {
      const country = getCountryByCode(countryCode)
      if (!country) {
        return NextResponse.json(
          { success: false, message: 'رمز الدولة غير صحيح' },
          { status: 400 }
        )
      }

      // Extract phone number part (without country code)
      // Remove + and country dial code digits
      const dialCodeDigits = country.dialCode.replace(/\D/g, '')
      const cleanPhone = phone.replace(/\D/g, '')
      
      // Check if phone starts with country code
      if (!cleanPhone.startsWith(dialCodeDigits)) {
      return NextResponse.json(
          { success: false, message: 'رقم الهاتف لا يطابق كود الدولة المختار' },
        { status: 400 }
      )
    }
      
      // Extract phone number without country code
      const phoneNumber = cleanPhone.substring(dialCodeDigits.length)
      
      const phoneValidation = validatePhone(phoneNumber, country)
      if (!phoneValidation.valid) {
        return NextResponse.json(
          { 
            success: false, 
            message: phoneValidation.errors[0]?.message || 'رقم الهاتف غير صحيح' 
          },
          { status: 400 }
        )
      }
    } else {
      // Basic validation for E.164 format
      const cleanPhone = phone.replace(/\D/g, '')
      if (!cleanPhone || cleanPhone.length < 7 || cleanPhone.length > 15) {
        return NextResponse.json(
          { success: false, message: 'رقم الهاتف غير صحيح' },
          { status: 400 }
        )
      }
    }

    // Rate limiting check (prevent abuse)
    // TODO: Add rate limiting middleware

    const result = await sendOTP(phone)

    if (result.success) {
      return NextResponse.json(result)
    } else {
      return NextResponse.json(result, { status: 400 })
    }
  } catch (error) {
    console.error('Error in send-otp API:', error)
    return NextResponse.json(
      { success: false, message: 'حدث خطأ في الخادم' },
      { status: 500 }
    )
  }
}


