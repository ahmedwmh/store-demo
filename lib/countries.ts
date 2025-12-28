/**
 * Country Codes and Phone Number Utilities
 * Supports international phone numbers with country codes
 */

export interface Country {
  code: string // ISO 3166-1 alpha-2 country code
  name: string // Country name in Arabic
  nameEn: string // Country name in English
  dialCode: string // International dialing code (e.g., "+966", "+964")
  flag: string // Flag emoji
  minLength: number // Minimum phone number length (without country code)
  maxLength: number // Maximum phone number length (without country code)
}

/**
 * List of supported countries with their phone codes
 * Ordered by common usage in the region
 */
export const COUNTRIES: Country[] = [
  {
    code: 'SA',
    name: 'السعودية',
    nameEn: 'Saudi Arabia',
    dialCode: '+966',
    flag: '🇸🇦',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'IQ',
    name: 'العراق',
    nameEn: 'Iraq',
    dialCode: '+964',
    flag: '🇮🇶',
    minLength: 9,
    maxLength: 10,
  },
  {
    code: 'AE',
    name: 'الإمارات',
    nameEn: 'United Arab Emirates',
    dialCode: '+971',
    flag: '🇦🇪',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'KW',
    name: 'الكويت',
    nameEn: 'Kuwait',
    dialCode: '+965',
    flag: '🇰🇼',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'QA',
    name: 'قطر',
    nameEn: 'Qatar',
    dialCode: '+974',
    flag: '🇶🇦',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'BH',
    name: 'البحرين',
    nameEn: 'Bahrain',
    dialCode: '+973',
    flag: '🇧🇭',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'OM',
    name: 'عمان',
    nameEn: 'Oman',
    dialCode: '+968',
    flag: '🇴🇲',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'JO',
    name: 'الأردن',
    nameEn: 'Jordan',
    dialCode: '+962',
    flag: '🇯🇴',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'LB',
    name: 'لبنان',
    nameEn: 'Lebanon',
    dialCode: '+961',
    flag: '🇱🇧',
    minLength: 7,
    maxLength: 8,
  },
  {
    code: 'SY',
    name: 'سوريا',
    nameEn: 'Syria',
    dialCode: '+963',
    flag: '🇸🇾',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'YE',
    name: 'اليمن',
    nameEn: 'Yemen',
    dialCode: '+967',
    flag: '🇾🇪',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'EG',
    name: 'مصر',
    nameEn: 'Egypt',
    dialCode: '+20',
    flag: '🇪🇬',
    minLength: 9,
    maxLength: 10,
  },
  {
    code: 'MA',
    name: 'المغرب',
    nameEn: 'Morocco',
    dialCode: '+212',
    flag: '🇲🇦',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'DZ',
    name: 'الجزائر',
    nameEn: 'Algeria',
    dialCode: '+213',
    flag: '🇩🇿',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'TN',
    name: 'تونس',
    nameEn: 'Tunisia',
    dialCode: '+216',
    flag: '🇹🇳',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'LY',
    name: 'ليبيا',
    nameEn: 'Libya',
    dialCode: '+218',
    flag: '🇱🇾',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'SD',
    name: 'السودان',
    nameEn: 'Sudan',
    dialCode: '+249',
    flag: '🇸🇩',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'US',
    name: 'الولايات المتحدة',
    nameEn: 'United States',
    dialCode: '+1',
    flag: '🇺🇸',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'GB',
    name: 'المملكة المتحدة',
    nameEn: 'United Kingdom',
    dialCode: '+44',
    flag: '🇬🇧',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'FR',
    name: 'فرنسا',
    nameEn: 'France',
    dialCode: '+33',
    flag: '🇫🇷',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'DE',
    name: 'ألمانيا',
    nameEn: 'Germany',
    dialCode: '+49',
    flag: '🇩🇪',
    minLength: 10,
    maxLength: 11,
  },
  {
    code: 'TR',
    name: 'تركيا',
    nameEn: 'Turkey',
    dialCode: '+90',
    flag: '🇹🇷',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'IN',
    name: 'الهند',
    nameEn: 'India',
    dialCode: '+91',
    flag: '🇮🇳',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'PK',
    name: 'باكستان',
    nameEn: 'Pakistan',
    dialCode: '+92',
    flag: '🇵🇰',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'BD',
    name: 'بنغلاديش',
    nameEn: 'Bangladesh',
    dialCode: '+880',
    flag: '🇧🇩',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'PH',
    name: 'الفلبين',
    nameEn: 'Philippines',
    dialCode: '+63',
    flag: '🇵🇭',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'ID',
    name: 'إندونيسيا',
    nameEn: 'Indonesia',
    dialCode: '+62',
    flag: '🇮🇩',
    minLength: 9,
    maxLength: 11,
  },
]

/**
 * Get country by code
 */
export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((country) => country.code === code)
}

/**
 * Get country by dial code
 */
export function getCountryByDialCode(dialCode: string): Country | undefined {
  return COUNTRIES.find((country) => country.dialCode === dialCode)
}

/**
 * Format full phone number with country code
 */
export function formatFullPhoneNumber(country: Country, phoneNumber: string): string {
  const cleanNumber = phoneNumber.replace(/\D/g, '')
  return `${country.dialCode}${cleanNumber}`
}

/**
 * Parse full phone number to extract country and number
 */
export function parsePhoneNumber(fullNumber: string): { country: Country | null; number: string } {
  const cleanNumber = fullNumber.replace(/\D/g, '')
  
  // Try to find matching country by dial code (longest match first)
  const sortedCountries = [...COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length)
  
  for (const country of sortedCountries) {
    const dialCodeDigits = country.dialCode.replace(/\D/g, '')
    if (cleanNumber.startsWith(dialCodeDigits)) {
      const number = cleanNumber.substring(dialCodeDigits.length)
      return { country, number }
    }
  }
  
  // Default to Saudi Arabia if no match
  const defaultCountry = COUNTRIES[0] // Saudi Arabia
  return { country: defaultCountry, number: cleanNumber }
}

