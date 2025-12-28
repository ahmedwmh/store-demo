'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { useCurrency } from '@/contexts/CurrencyContext'
import { getAllCurrencies } from '@/lib/currencies'
import { cn } from '@/lib/utils'

/**
 * Currency Selector Component
 * Displays a dropdown to select currency
 * Matches Brainwave design system
 */
export function CurrencySelector({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const currencies = getAllCurrencies()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleSelect = (code: string) => {
    setCurrency(code)
    setIsOpen(false)
  }

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {/* Currency Button with colorful border like other buttons */}
      <div
        className={cn(
          'relative p-0.5 rounded-lg',
          'bg-n-6 transition-all duration-500 ease-out',
          'hover:bg-conic-gradient',
          'hover:shadow-[0_0_20px_rgba(172,106,255,0.3),0_0_40px_rgba(255,200,118,0.2)]'
        )}
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'relative flex items-center gap-2 px-4 py-2',
            'bg-n-8 rounded-[0.4375rem]',
            'font-baloo text-sm text-n-1',
            'transition-all duration-200',
            'outline-none',
            'hover:text-color-1',
            'min-w-[7rem]'
          )}
        >
          <span className="font-semibold">{currency.symbol}</span>
          <span className="hidden xl:block text-xs text-n-4">{currency.code}</span>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-n-4 transition-transform duration-200 mr-auto',
              isOpen && 'rotate-180'
            )}
          />
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            'absolute top-full left-0 mt-2 w-56 z-50',
            'bg-n-8 border border-n-6 rounded-xl',
            'shadow-[0_10px_40px_rgba(0,0,0,0.3)]',
            'backdrop-blur-xl overflow-hidden',
            'animate-in fade-in slide-in-from-top-2 duration-200',
            'max-h-[20rem] overflow-y-auto'
          )}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-n-6">
            <div className="font-baloo font-semibold text-n-1 text-sm">
              اختر العملة
            </div>
          </div>

          {/* Currency List */}
          <div className="py-2">
            {currencies.map((curr) => (
              <button
                key={curr.code}
                type="button"
                onClick={() => handleSelect(curr.code)}
                className={cn(
                  'flex items-center justify-between w-full px-4 py-2.5 text-sm text-n-1',
                  'hover:bg-n-7 transition-colors',
                  'font-baloo',
                  currency.code === curr.code && 'bg-n-7/50 text-color-1'
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-base">{curr.symbol}</span>
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-semibold">{curr.nameAr}</span>
                    <span className="text-xs text-n-4">{curr.code}</span>
                  </div>
                </div>
                {currency.code === curr.code && (
                  <div className="w-2 h-2 rounded-full bg-color-1"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

