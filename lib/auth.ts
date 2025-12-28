import { prisma } from './prisma'
import { generateOTP, cleanPhone } from './utils'
import { cookies } from 'next/headers'
import { createHash, randomBytes, pbkdf2Sync } from 'crypto'

// UltraMsg API Configuration - from .env
const API_URL_WHATSAPP = process.env.API_URL_WHATSAPP || 'https://api.ultramsg.com'
const API_TOKEN_WHATSAPP = process.env.API_TOKEN_WHATSAPP || ''
const API_INSTANCE_ID_WHATSAPP = process.env.API_INSTANCE_ID_WHATSAPP || ''

// Password hashing using Node.js crypto (secure alternative to bcrypt)
const SALT_LENGTH = 16
const ITERATIONS = 100000
const KEY_LENGTH = 64
const DIGEST = 'sha512'

/**
 * Hash password securely
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_LENGTH).toString('hex')
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('hex')
  return `${salt}:${hash}`
}

/**
 * Verify password against hash
 */
export function verifyPassword(password: string, hash: string): boolean {
  const [salt, storedHash] = hash.split(':')
  if (!salt || !storedHash) return false
  
  const computedHash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('hex')
  return computedHash === storedHash
}

export interface AuthUser {
  id: string
  phone: string
  email: string | null
  name: string | null
  role: 'USER' | 'ADMIN'
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('user_id')?.value

    if (!userId) return null

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        role: true,
      },
    })

    return user as AuthUser | null
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth()
  if (user.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required')
  }
  return user
}

/**
 * Send OTP via WhatsApp
 * Supports international phone numbers in E.164 format (e.g., +966501234567)
 * @param phone - Full phone number in E.164 format (with country code)
 */
export async function sendOTP(phone: string): Promise<{ success: boolean; message: string }> {
  try {
    // Phone should be in E.164 format (e.g., +966501234567)
    // Remove + if present and store without it
    const cleanedPhone = phone.replace(/^\+/, '').replace(/\D/g, '')
    
    if (!cleanedPhone || cleanedPhone.length < 7) {
      return {
        success: false,
        message: 'رقم الهاتف غير صحيح',
      }
    }
    
    // Generate OTP
    const code = generateOTP()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Save OTP to database (store with + prefix for consistency)
    await prisma.oTP.create({
      data: {
        phone: `+${cleanedPhone}`, // Store in E.164 format
        code,
        expiresAt,
      },
    })

    // Send OTP via UltraMsg WhatsApp API
    if (API_TOKEN_WHATSAPP && API_INSTANCE_ID_WHATSAPP) {
      const message = `رمز التحقق الخاص بك هو: ${code}\n\nصالح لمدة 10 دقائق`
      
      // WhatsApp API expects number without + prefix
      const whatsappPhone = cleanedPhone
      
      // Build API URL intelligently
      // Handle both cases: URL with or without instance path
      let apiUrl: string
      let baseUrl = API_URL_WHATSAPP.trim()
      
      // Remove trailing slash
      baseUrl = baseUrl.replace(/\/+$/, '')
      
      // Check if URL already contains /instance path
      if (baseUrl.match(/\/instance\d+/i)) {
        // URL already contains instance path (e.g., https://api.ultramsg.com/instance150041)
        // Use it directly, just add /messages/chat
        apiUrl = `${baseUrl}/messages/chat`
      } else {
        // URL doesn't contain instance path, extract from API_INSTANCE_ID_WHATSAPP
        let instanceId = API_INSTANCE_ID_WHATSAPP.trim()
        // Remove "instance" prefix if present (case insensitive)
        instanceId = instanceId.replace(/^instance/i, '')
        // Remove any leading/trailing slashes
        instanceId = instanceId.replace(/^\/+|\/+$/g, '')
        // Build URL with instance ID
        apiUrl = `${baseUrl}/instance${instanceId}/messages/chat`
      }
      
      console.log('Sending OTP via UltraMsg:', {
        url: apiUrl,
        phone: whatsappPhone,
        hasToken: !!API_TOKEN_WHATSAPP,
        hasInstanceId: !!API_INSTANCE_ID_WHATSAPP,
      })
      
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            token: API_TOKEN_WHATSAPP,
            to: whatsappPhone,
            body: message,
          }),
        })

      if (!response.ok) {
          const errorText = await response.text()
          console.error('Failed to send OTP via UltraMsg:', {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
            url: apiUrl,
          })
          // Continue anyway - OTP is saved in DB
        } else {
          const result = await response.text()
          console.log('OTP sent successfully via UltraMsg:', result)
        }
      } catch (fetchError) {
        console.error('Error fetching UltraMsg API:', fetchError)
        // Continue anyway - OTP is saved in DB
      }
    } else {
      console.warn('UltraMsg API credentials not configured:', {
        hasToken: !!API_TOKEN_WHATSAPP,
        hasInstanceId: !!API_INSTANCE_ID_WHATSAPP,
        hasUrl: !!API_URL_WHATSAPP,
      })
    }

    return {
      success: true,
      message: 'تم إرسال رمز التحقق بنجاح',
    }
  } catch (error) {
    console.error('Error sending OTP:', error)
    return {
      success: false,
      message: 'حدث خطأ أثناء إرسال رمز التحقق',
    }
  }
}

/**
 * Verify OTP code (without creating user)
 */
/**
 * Verify OTP code only (without creating user)
 * Used in registration flow before password step
 * @param phone - Full phone number in E.164 format
 * @param code - OTP code
 */
export async function verifyOTPCode(phone: string, code: string): Promise<{ success: boolean }> {
  try {
    // Normalize phone to E.164 format
    const normalizedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`

    // Find valid OTP
    const otp = await prisma.oTP.findFirst({
      where: {
        phone: normalizedPhone,
        code,
        expiresAt: { gt: new Date() },
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!otp) {
      return { success: false }
    }

    // Mark OTP as verified (but don't create user yet)
    await prisma.oTP.update({
      where: { id: otp.id },
      data: { verified: true },
    })

    return { success: true }
  } catch (error) {
    console.error('Error verifying OTP code:', error)
    return { success: false }
  }
}

/**
 * Verify OTP and create/login user
 * Supports international phone numbers in E.164 format
 * @param phone - Full phone number in E.164 format
 * @param code - OTP code
 */
export async function verifyOTP(phone: string, code: string): Promise<{ success: boolean; user?: AuthUser }> {
  try {
    // Normalize phone to E.164 format
    const normalizedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`

    // Find valid OTP
    const otp = await prisma.oTP.findFirst({
      where: {
        phone: normalizedPhone,
        code,
        expiresAt: { gt: new Date() },
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!otp) {
      return {
        success: false,
      }
    }

    // Mark OTP as verified
    await prisma.oTP.update({
      where: { id: otp.id },
      data: { verified: true },
    })

    // Find or create user (store phone in E.164 format)
    let user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: normalizedPhone,
          phoneVerified: true,
        },
      })
    } else if (!user.phoneVerified) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { phoneVerified: true },
      })
    }

    return {
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    }
  } catch (error) {
    console.error('Error verifying OTP:', error)
    return {
      success: false,
    }
  }
}

/**
 * Verify password for login
 * Supports international phone numbers in E.164 format
 * @param phone - Full phone number in E.164 format
 * @param password - User password
 */
export async function verifyUserPassword(phone: string, password: string): Promise<{ success: boolean; user?: AuthUser }> {
  try {
    // Normalize phone to E.164 format
    const normalizedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`

    // Find user
    const user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    })

    if (!user || !user.passwordHash) {
      return { success: false }
    }

    // Verify password
    const isValid = verifyPassword(password, user.passwordHash)
    if (!isValid) {
      return { success: false }
    }

    return {
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    }
  } catch (error) {
    console.error('Error verifying password:', error)
    return { success: false }
  }
}

/**
 * Set user session
 */
export async function setUserSession(userId: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set('user_id', userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })
}
