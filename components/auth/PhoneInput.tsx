'use client'

import { InputHTMLAttributes, forwardRef } from 'react'
import Image from 'next/image'
import { CountryCodeSelector } from './CountryCodeSelector'
import { type Country } from '@/lib/countries'
import { cn } from '@/lib/utils'

interface PhoneInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  icon?: string
  iconAlt?: string
  error?: boolean
  country: Country
  onCountryChange: (country: Country) => void
}

/**
 * Phone Input Component with Country Selector
 * Unified phone input with country code selection
 * Matches Brainwave design system
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ icon, iconAlt, error, country, onCountryChange, className, ...props }, ref) => {
    return (
      <div className="relative flex items-center gap-2">
        {/* Country Code Selector */}
        <CountryCodeSelector
          selectedCountry={country}
          onCountryChange={onCountryChange}
          className="flex-shrink-0"
        />

        {/* Phone Number Input */}
        <div className="relative flex-1">
          {icon && (
            <Image
              className="absolute top-4 right-0 w-6 pointer-events-none z-10"
              src={icon}
              width={24}
              height={24}
              alt={iconAlt || 'Icon'}
            />
          )}
          <input
            ref={ref}
            type="tel"
            className={cn(
              'w-full h-14 pr-12 pl-4 bg-transparent',
              'border-b border-n-1/15',
              'font-baloo font-light placeholder:text-n-4',
              'outline-none transition-colors',
              'focus:border-n-1/30',
              error && 'border-color-3/50 focus:border-color-3',
              className
            )}
            dir="ltr"
            {...props}
          />
        </div>
      </div>
    )
  }
)

PhoneInput.displayName = 'PhoneInput'

