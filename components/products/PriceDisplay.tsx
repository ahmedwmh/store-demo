'use client'

import { useCurrency } from '@/contexts/CurrencyContext'
import { cn } from '@/lib/utils'

interface PriceDisplayProps {
  price: number | string
  comparePrice?: number | string | null
  className?: string
  priceClassName?: string
  comparePriceClassName?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

/**
 * Price Display Component
 * Displays price with currency conversion
 * Can be used in both client and server components
 */
export function PriceDisplay({
  price,
  comparePrice,
  className,
  priceClassName,
  comparePriceClassName,
  size = 'md',
}: PriceDisplayProps) {
  const { format } = useCurrency()
  
  const priceInIQD = Number(price)
  const comparePriceInIQD = comparePrice ? Number(comparePrice) : null
  
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  }

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <span className={cn(
        'font-baloo font-bold text-color-1',
        sizeClasses[size],
        priceClassName
      )}>
        {format(priceInIQD)}
      </span>
      {comparePriceInIQD && (
        <span className={cn(
          'font-baloo text-n-4 line-through font-medium',
          size === 'xl' ? 'text-xl' : size === 'lg' ? 'text-lg' : 'text-base',
          comparePriceClassName
        )}>
          {format(comparePriceInIQD)}
        </span>
      )}
    </div>
  )
}

