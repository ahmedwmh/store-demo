import { NextRequest, NextResponse } from 'next/server'
import { hashPassword, setUserSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { validateName, validatePassword, validatePasswordConfirm, validateOTP, validatePhone } from '@/lib/auth-validation'
import { getCountryByCode } from '@/lib/countries'

/**
 * Register new user
 * POST /api/auth/register
 * Body: { name: string, phone: string, otp: string, password: string, confirmPassword: string }
 * 
 * Flow:
 * 1. User enters name and phone
 * 2. OTP is sent and verified
 * 3. User sets password
 * 4. User is created and logged in
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, phone, otp, password, confirmPassword } = body

    // Validate all inputs
    const nameValidation = validateName(name || '')
    if (!nameValidation.valid) {
      return NextResponse.json(
        { 
          success: false, 
          message: nameValidation.errors[0]?.message || 'الاسم غير صحيح' 
        },
        { status: 400 }
      )
    }

    // Phone should be in E.164 format, but we need to validate the number part
    // Extract country code from phone if available, or use provided countryCode
    const countryCode = body.countryCode || 'SA' // Default to Saudi Arabia
    const country = getCountryByCode(countryCode)
    
    if (!country) {
      return NextResponse.json(
        { success: false, message: 'رمز الدولة غير صحيح' },
        { status: 400 }
      )
    }

    // Extract phone number part (without country code)
    // Phone is in E.164 format (e.g., +9647713553241)
    const dialCodeDigits = country.dialCode.replace(/\D/g, '')
    const cleanPhone = phone.replace(/\D/g, '')
    
    // Check if phone starts with country dial code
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

    const confirmPasswordValidation = validatePasswordConfirm(password || '', confirmPassword || '')
    if (!confirmPasswordValidation.valid) {
      return NextResponse.json(
        { 
          success: false, 
          message: confirmPasswordValidation.errors[0]?.message || 'تأكيد كلمة المرور غير صحيح' 
        },
        { status: 400 }
      )
    }

    // Normalize phone to E.164 format
    const normalizedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`

    // Verify OTP was verified recently (within last 10 minutes)
    const recentOTP = await prisma.oTP.findFirst({
      where: {
        phone: normalizedPhone,
        code: otp,
        expiresAt: { gt: new Date() },
        verified: true,
        createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) }, // Last 10 minutes
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!recentOTP) {
      return NextResponse.json(
        { success: false, message: 'رمز التحقق غير صحيح أو منتهي الصلاحية. يرجى التحقق من الرمز أولاً' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    })

    if (existingUser) {
      // User exists, update with password
      if (existingUser.passwordHash) {
        return NextResponse.json(
          { success: false, message: 'هذا الرقم مسجل بالفعل. يرجى تسجيل الدخول' },
          { status: 400 }
        )
      }

      // User exists but no password, update with password
      const passwordHash = hashPassword(password)
      const updatedUser = await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: name.trim(),
          passwordHash,
          phoneVerified: true,
        },
      })

      await setUserSession(updatedUser.id)

      return NextResponse.json({
        success: true,
        user: {
          id: updatedUser.id,
          phone: updatedUser.phone,
          email: updatedUser.email,
          name: updatedUser.name,
          role: updatedUser.role,
        },
      })
    }

    // Create new user (store phone in E.164 format)
    const passwordHash = hashPassword(password)
    const newUser = await prisma.user.create({
      data: {
        phone: normalizedPhone,
        name: name.trim(),
        passwordHash,
        phoneVerified: true,
      },
    })

    await setUserSession(newUser.id)

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        phone: newUser.phone,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
    })
  } catch (error: any) {
    console.error('Error in register API:', error)
    
    // Handle unique constraint violation
    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, message: 'هذا الرقم مسجل بالفعل' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'حدث خطأ في الخادم' },
      { status: 500 }
    )
  }
}

