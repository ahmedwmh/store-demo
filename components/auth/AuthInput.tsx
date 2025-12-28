'use client'

import { InputHTMLAttributes, forwardRef } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: string
  iconAlt?: string
  error?: boolean
}

/**
 * Unified Auth Input Component
 * Consistent input styling across auth pages - Brainwave design
 */
export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ icon, iconAlt, error, className, ...props }, ref) => {
    return (
      <div className="relative">
        {icon && (
          <Image
            className="absolute top-4 left-0 w-6 pointer-events-none z-10"
            src={icon}
            width={24}
            height={24}
            alt={iconAlt || 'Icon'}
          />
        )}
        <input
          ref={ref}
          className={cn(
            'w-full h-14 pl-12 bg-transparent',
            'border-b border-n-1/15',
            'font-baloo font-light placeholder:text-n-4',
            'outline-none transition-colors',
            'focus:border-n-1/30',
            error && 'border-color-3/50 focus:border-color-3',
            className
          )}
          {...props}
        />
      </div>
    )
  }
)

AuthInput.displayName = 'AuthInput'

