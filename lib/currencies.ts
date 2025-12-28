/**
 * Currency System
 * Supports multiple currencies with conversion rates
 * Base currency: Iraqi Dinar (IQD)
 */

export interface Currency {
  code: string
  name: string
  nameAr: string
  symbol: string
  rate: number // Rate relative to IQD (1 IQD = rate)
  decimals?: number // Number of decimal places (default: 2)
}

/**
 * Currency definitions
 * Rates are relative to Iraqi Dinar (IQD)
 * Example: 1 IQD = 0.00076 USD means 1 USD = ~1316 IQD
 */
export const CURRENCIES: Record<string, Currency> = {
  IQD: {
    code: 'IQD',
    name: 'Iraqi Dinar',
    nameAr: 'دينار عراقي',
    symbol: 'د.ع',
    rate: 1, // Base currency
    decimals: 0, // No decimals for IQD
  },
  USD: {
    code: 'USD',
    name: 'US Dollar',
    nameAr: 'دولار أمريكي',
    symbol: '$',
    rate: 0.00076, // 1 IQD = 0.00076 USD (approx 1 USD = 1316 IQD)
    decimals: 2,
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    nameAr: 'يورو',
    symbol: '€',
    rate: 0.00070, // 1 IQD = 0.00070 EUR (approx 1 EUR = 1429 IQD)
    decimals: 2,
  },
  SAR: {
    code: 'SAR',
    name: 'Saudi Riyal',
    nameAr: 'ريال سعودي',
    symbol: 'ر.س',
    rate: 0.00285, // 1 IQD = 0.00285 SAR (approx 1 SAR = 351 IQD)
    decimals: 2,
  },
  AED: {
    code: 'AED',
    name: 'UAE Dirham',
    nameAr: 'درهم إماراتي',
    symbol: 'د.إ',
    rate: 0.00279, // 1 IQD = 0.00279 AED (approx 1 AED = 358 IQD)
    decimals: 2,
  },
  GBP: {
    code: 'GBP',
    name: 'British Pound',
    nameAr: 'جنيه إسترليني',
    symbol: '£',
    rate: 0.00060, // 1 IQD = 0.00060 GBP (approx 1 GBP = 1667 IQD)
    decimals: 2,
  },
}

/**
 * Default currency (Iraqi Dinar)
 */
export const DEFAULT_CURRENCY = 'IQD'

/**
 * Get currency by code
 */
export function getCurrency(code: string): Currency {
  return CURRENCIES[code.toUpperCase()] || CURRENCIES[DEFAULT_CURRENCY]
}

/**
 * Convert amount from one currency to another
 * @param amount - Amount in source currency
 * @param fromCurrency - Source currency code
 * @param toCurrency - Target currency code
 * @returns Converted amount
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number {
  if (fromCurrency === toCurrency) return amount

  const from = getCurrency(fromCurrency)
  const to = getCurrency(toCurrency)

  // Convert to IQD first, then to target currency
  // amount in IQD = amount / from.rate
  // amount in target = (amount / from.rate) * to.rate
  const amountInIQD = amount / from.rate
  const convertedAmount = amountInIQD * to.rate

  return convertedAmount
}

/**
 * Format currency amount
 * @param amount - Amount to format
 * @param currencyCode - Currency code
 * @returns Formatted string (e.g., "200 IQD")
 */
export function formatCurrency(amount: number, currencyCode: string = DEFAULT_CURRENCY): string {
  const currency = getCurrency(currencyCode)
  const decimals = currency.decimals ?? 2

  // Round to appropriate decimal places
  const rounded = Math.round(amount * Math.pow(10, decimals)) / Math.pow(10, decimals)

  // Format number with English digits (not Arabic)
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rounded)

  // Add currency code (e.g., "200 IQD")
  return `${formatted} ${currency.code}`
}

/**
 * Get all available currencies as array
 */
export function getAllCurrencies(): Currency[] {
  return Object.values(CURRENCIES)
}

