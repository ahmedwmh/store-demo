'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Currency, DEFAULT_CURRENCY, getCurrency } from '@/lib/currencies'

interface CurrencyContextType {
  currency: Currency
  setCurrency: (code: string) => void
  convert: (amount: number) => number
  format: (amount: number) => string
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

const CURRENCY_STORAGE_KEY = 'themind-store-currency'

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currencyCode, setCurrencyCode] = useState<string>(DEFAULT_CURRENCY)
  const [currency, setCurrencyState] = useState<Currency>(getCurrency(DEFAULT_CURRENCY))

  // Load currency from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY)
      if (saved && getCurrency(saved)) {
        setCurrencyCode(saved)
        setCurrencyState(getCurrency(saved))
      }
    } catch (error) {
      console.error('Error loading currency from localStorage:', error)
    }
  }, [])

  // Update currency
  const setCurrency = (code: string) => {
    const newCurrency = getCurrency(code)
    setCurrencyCode(code)
    setCurrencyState(newCurrency)
    
    // Save to localStorage
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, code)
    } catch (error) {
      console.error('Error saving currency to localStorage:', error)
    }
  }

  // Convert amount from IQD to current currency
  const convert = (amount: number): number => {
    if (currencyCode === DEFAULT_CURRENCY) return amount
    const { rate } = currency
    return amount * rate
  }

  // Format amount with current currency
  const format = (amount: number): string => {
    const converted = convert(amount)
    const decimals = currency.decimals ?? 2
    const rounded = Math.round(converted * Math.pow(10, decimals)) / Math.pow(10, decimals)
    
    // Use English digits (not Arabic)
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(rounded)

    // Return format: "200 IQD" instead of "٢٠٠ د.ع"
    return `${formatted} ${currency.code}`
  }

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        convert,
        format,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider')
  }
  return context
}

