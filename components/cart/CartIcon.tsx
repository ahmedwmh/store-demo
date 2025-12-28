'use client'

import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'

interface CartIconProps {
  className?: string
}

/**
 * Cart Icon Component
 * Displays shopping cart icon with item count badge
 * Matches Brainwave design system
 */
export function CartIcon({ className }: CartIconProps) {
  const [itemCount, setItemCount] = useState(0)

  // Fetch cart items count
  useEffect(() => {
    async function fetchCartCount() {
      try {
        const response = await fetch('/api/cart')
        if (response.ok) {
          const data = await response.json()
          const count = data.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0
          setItemCount(count)
        }
      } catch (error) {
        console.error('Error fetching cart count:', error)
      }
    }

    fetchCartCount()
    // Refresh cart count periodically
    const interval = setInterval(fetchCartCount, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Link href="/cart" className={cn('relative', className)}>
      {/* Cart Button with colorful border like other buttons */}
      <div
        className={cn(
          'relative p-0.5 rounded-lg',
          'bg-n-6 transition-all duration-500 ease-out',
          'hover:bg-conic-gradient',
          'hover:shadow-[0_0_20px_rgba(172,106,255,0.3),0_0_40px_rgba(255,200,118,0.2)]'
        )}
      >
        <div
          className={cn(
            'relative flex items-center justify-center p-2.5',
            'bg-n-8 rounded-[0.4375rem]',
            'transition-all duration-200',
            'outline-none'
          )}
        >
          <ShoppingCart className="w-5 h-5 text-n-1" />
          
          {/* Item Count Badge */}
          {itemCount > 0 && (
            <span
              className={cn(
                'absolute -top-1 -right-1',
                'min-w-[1.25rem] h-5 px-1.5',
                'bg-color-3 text-n-8',
                'rounded-full text-xs font-bold font-baloo',
                'flex items-center justify-center',
                'border-2 border-n-8'
              )}
            >
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

