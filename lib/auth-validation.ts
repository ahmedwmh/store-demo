/**
 * Unified Authentication Validation
 * Centralized validation logic for auth forms
 * Supports international phone numbers
 */

import { type Country } from './countries'

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

/**
 * Validate phone number with country code
 * @param phoneNumber - Phone number without country code
 * @param country - Country object with validation rules
 */
export function validatePhone(phoneNumber: string, country: Country): ValidationResult {
  const errors: ValidationError[] = []
  
  // Clean the phone number first (remove all non-digits)
  const cleanNumber = phoneNumber ? phoneNumber.replace(/\D/g, '') : ''

  // Check if phone number is empty after cleaning
  if (!cleanNumber || cleanNumber.length === 0) {
    errors.push({ field: 'phone', message: 'رقم الهاتف مطلوب' })
    return {
      valid: false,
      errors,
    }
  }

  // Validate length based on country rules
  if (cleanNumber.length < country.minLength) {
    errors.push({
      field: 'phone',
      message: `رقم الهاتف يجب أن يكون على الأقل ${country.minLength} أرقام`,
    })
  } else if (cleanNumber.length > country.maxLength) {
    errors.push({
      field: 'phone',
      message: `رقم الهاتف يجب أن يكون على الأكثر ${country.maxLength} أرقام`,
    })
  }

  // Validate that it contains only digits (should always pass after cleaning, but double-check)
  if (cleanNumber && !/^\d+$/.test(cleanNumber)) {
    errors.push({ field: 'phone', message: 'رقم الهاتف يجب أن يحتوي على أرقام فقط' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate phone number (legacy - for backward compatibility)
 * @deprecated Use validatePhone(phoneNumber, country) instead
 */
export function validatePhoneLegacy(phone: string): ValidationResult {
  const errors: ValidationError[] = []
  const cleanPhone = phone.replace(/\D/g, '')

  if (!phone || phone.trim() === '') {
    errors.push({ field: 'phone', message: 'رقم الهاتف مطلوب' })
  } else if (cleanPhone.length < 7 || cleanPhone.length > 15) {
    errors.push({ field: 'phone', message: 'رقم الهاتف غير صحيح' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate name
 */
export function validateName(name: string): ValidationResult {
  const errors: ValidationError[] = []

  if (!name || name.trim() === '') {
    errors.push({ field: 'name', message: 'الاسم مطلوب' })
  } else if (name.trim().length < 2) {
    errors.push({ field: 'name', message: 'الاسم يجب أن يكون على الأقل حرفين' })
  } else if (name.trim().length > 50) {
    errors.push({ field: 'name', message: 'الاسم يجب أن يكون أقل من 50 حرف' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate password
 */
export function validatePassword(password: string): ValidationResult {
  const errors: ValidationError[] = []

  if (!password || password === '') {
    errors.push({ field: 'password', message: 'كلمة المرور مطلوبة' })
  } else if (password.length < 8) {
    errors.push({ field: 'password', message: 'كلمة المرور يجب أن تكون على الأقل 8 أحرف' })
  } else if (password.length > 128) {
    errors.push({ field: 'password', message: 'كلمة المرور يجب أن تكون أقل من 128 حرف' })
  } else if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password) && !/(?=.*[0-9])/.test(password)) {
    errors.push({ field: 'password', message: 'كلمة المرور يجب أن تحتوي على حروف وأرقام' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate password confirmation
 */
export function validatePasswordConfirm(password: string, confirmPassword: string): ValidationResult {
  const errors: ValidationError[] = []

  if (!confirmPassword || confirmPassword === '') {
    errors.push({ field: 'confirmPassword', message: 'تأكيد كلمة المرور مطلوب' })
  } else if (password !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'كلمة المرور وتأكيدها غير متطابقين' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate OTP code
 */
export function validateOTP(otp: string): ValidationResult {
  const errors: ValidationError[] = []
  const cleanOTP = otp.replace(/\D/g, '')

  if (!otp || otp.trim() === '') {
    errors.push({ field: 'otp', message: 'رمز التحقق مطلوب' })
  } else if (cleanOTP.length !== 6) {
    errors.push({ field: 'otp', message: 'رمز التحقق يجب أن يكون 6 أرقام' })
  } else if (!/^\d{6}$/.test(cleanOTP)) {
    errors.push({ field: 'otp', message: 'رمز التحقق يجب أن يحتوي على أرقام فقط' })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Clean phone number for storage
 * Removes all non-digit characters
 */
export function cleanPhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

/**
 * Format full phone number with country code for storage
 * @param country - Country object
 * @param phoneNumber - Phone number without country code
 * @returns Full phone number in E.164 format (e.g., +966501234567)
 */
export function formatFullPhoneForStorage(country: Country, phoneNumber: string): string {
  const cleanNumber = cleanPhone(phoneNumber)
  const dialCodeDigits = country.dialCode.replace(/\D/g, '')
  return `+${dialCodeDigits}${cleanNumber}`
}

/**
 * Format phone number for display
 * @param country - Country object
 * @param phoneNumber - Phone number without country code
 */
export function formatPhoneForDisplay(country: Country, phoneNumber: string): string {
  const cleanNumber = cleanPhone(phoneNumber)
  return `${country.dialCode} ${cleanNumber}`
}

/**
 * Parse stored phone number to extract country and number
 * @param fullPhoneNumber - Full phone number in E.164 format (e.g., +966501234567)
 */
export function parseStoredPhone(fullPhoneNumber: string): {
  countryCode: string
  dialCode: string
  number: string
} {
  const cleanNumber = fullPhoneNumber.replace(/\D/g, '')
  
  // Try to match with known country codes (sorted by length, longest first)
  const countryCodes = [
    { code: 'BD', dial: '880' },
    { code: 'SD', dial: '249' },
    { code: 'LY', dial: '218' },
    { code: 'DZ', dial: '213' },
    { code: 'MA', dial: '212' },
    { code: 'IQ', dial: '964' },
    { code: 'SA', dial: '966' },
    { code: 'AE', dial: '971' },
    { code: 'YE', dial: '967' },
    { code: 'SY', dial: '963' },
    { code: 'JO', dial: '962' },
    { code: 'LB', dial: '961' },
    { code: 'OM', dial: '968' },
    { code: 'QA', dial: '974' },
    { code: 'BH', dial: '973' },
    { code: 'KW', dial: '965' },
    { code: 'EG', dial: '20' },
    { code: 'TR', dial: '90' },
    { code: 'IN', dial: '91' },
    { code: 'PK', dial: '92' },
    { code: 'PH', dial: '63' },
    { code: 'ID', dial: '62' },
    { code: 'US', dial: '1' },
    { code: 'GB', dial: '44' },
    { code: 'FR', dial: '33' },
    { code: 'DE', dial: '49' },
  ]

  for (const country of countryCodes) {
    if (cleanNumber.startsWith(country.dial)) {
      return {
        countryCode: country.code,
        dialCode: `+${country.dial}`,
        number: cleanNumber.substring(country.dial.length),
      }
    }
  }

  // Default to Saudi Arabia
  return {
    countryCode: 'SA',
    dialCode: '+966',
    number: cleanNumber.startsWith('966') ? cleanNumber.substring(3) : cleanNumber,
  }
}

