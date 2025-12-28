import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format price - This function is kept for backward compatibility
 * For new code, use useCurrency().format() hook instead
 * @deprecated Use useCurrency().format() from CurrencyContext instead
 */
export function formatPrice(price: number | string | null | undefined): string {
  if (!price) return "0.00 د.ع"
  const numPrice = typeof price === "string" ? parseFloat(price) : price
  
  // Format as Iraqi Dinar by default
  return new Intl.NumberFormat("ar-IQ", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numPrice) + " د.ع"
}

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `ORD-${timestamp}-${random}`
}

export function generateDownloadKey(): string {
  return `dl_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Clean phone number for storage
 */
export function cleanPhone(phone: string): string {
  const clean = phone.replace(/\D/g, '')
  // Convert 9665xxxxxxxx to 05xxxxxxxx
  if (clean.startsWith('9665') && clean.length === 12) {
    return '0' + clean.substring(3)
  }
  return clean
}


