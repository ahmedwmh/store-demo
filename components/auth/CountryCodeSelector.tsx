'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { COUNTRIES, type Country } from '@/lib/countries'
import { cn } from '@/lib/utils'

interface CountryCodeSelectorProps {
  selectedCountry: Country
  onCountryChange: (country: Country) => void
  className?: string
}

/**
 * Country Code Selector Component
 * Beautiful dropdown for selecting country with phone code
 * Matches Brainwave design system
 */
export function CountryCodeSelector({
  selectedCountry,
  onCountryChange,
  className,
}: CountryCodeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Filter countries based on search
  const filteredCountries = COUNTRIES.filter(
    (country) =>
      country.name.includes(searchQuery) ||
      country.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.dialCode.includes(searchQuery) ||
      country.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      // Focus search input when opened
      setTimeout(() => inputRef.current?.focus(), 100)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleSelect = (country: Country) => {
    onCountryChange(country)
    setIsOpen(false)
    setSearchQuery('')
  }

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {/* Selected Country Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 h-14 px-3',
          'bg-transparent border-b border-n-1/15',
          'font-baloo font-light text-n-1',
          'outline-none transition-colors',
          'hover:border-n-1/30 focus:border-n-1/30',
          'min-w-[7rem]'
        )}
      >
        <span className="text-lg">{selectedCountry.flag}</span>
        <span className="text-sm">{selectedCountry.dialCode}</span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-n-4 transition-transform duration-200 ml-auto',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            'absolute top-full left-0 right-0 z-50 mt-1',
            'bg-n-8 border border-n-6 rounded-xl',
            'shadow-[0_10px_40px_rgba(0,0,0,0.3)]',
            'max-h-[20rem] overflow-hidden',
            'backdrop-blur-xl'
          )}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-n-6 sticky top-0 bg-n-8">
            <input
              ref={inputRef}
              type="text"
              placeholder="ابحث عن الدولة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full h-10 px-3',
                'bg-n-7 border border-n-6 rounded-lg',
                'text-n-1 placeholder:text-n-4',
                'font-baloo text-sm',
                'outline-none transition-colors',
                'focus:border-n-1/30'
              )}
            />
          </div>

          {/* Countries List */}
          <div className="overflow-y-auto max-h-[16rem]">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleSelect(country)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3',
                    'text-right transition-colors',
                    'hover:bg-n-7',
                    selectedCountry.code === country.code && 'bg-n-7/50'
                  )}
                >
                  <span className="text-xl">{country.flag}</span>
                  <div className="flex-1 text-right">
                    <div className="text-sm font-medium text-n-1">{country.name}</div>
                    <div className="text-xs text-n-4">{country.nameEn}</div>
                  </div>
                  <span className="text-sm text-n-4 font-mono">{country.dialCode}</span>
                </button>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-n-4 text-sm">
                لا توجد نتائج
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

