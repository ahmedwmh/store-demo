'use client'

import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ErrorDisplayProps {
  message: string
  className?: string
}

/**
 * Unified Error Display Component
 * Displays error messages consistently across auth pages
 */
export function ErrorDisplay({ message, className }: ErrorDisplayProps) {
  if (!message) return null

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-3 rounded-lg',
        'bg-color-3/10 border border-color-3/30',
        'text-color-3 text-sm font-medium',
        'animate-in fade-in slide-in-from-top-2 duration-300',
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  )
}

