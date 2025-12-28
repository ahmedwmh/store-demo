'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ProductHoverWrapperProps {
  children: ReactNode
  className?: string
}

/**
 * Unified Product Hover Wrapper Component
 * Provides consistent hover effects across ALL products with:
 * - Smooth border color transitions with conic gradient
 * - Enhanced glow effects on hover
 * - Image zoom on hover
 * - Scale animation
 * - Color palette from design tokens
 */
export function ProductHoverWrapper({ 
  children, 
  className
}: ProductHoverWrapperProps) {
  return (
    <div 
      className={cn(
        'group relative p-0.5 rounded-[1.75rem]',
        // Unified border style - starts with subtle n-6, changes to colorful conic gradient on hover (like brainwave-landing)
        'bg-n-6',
        'transition-all duration-500 ease-out',
        // Enhanced hover effects - scale and beautiful conic gradient border
        'hover:scale-[1.02]',
        // Beautiful conic gradient border on hover - like brainwave-landing
        'hover:bg-conic-gradient',
        className
      )}
    >
      <div 
        className={cn(
          'relative bg-n-8 rounded-[1.6875rem] overflow-hidden h-full flex flex-col',
          'transition-all duration-500 ease-out',
          // No background color change on hover - keep it clean like brainwave-landing
          // Subtle inner glow effect on hover
          'group-hover:shadow-[inset_0_0_30px_rgba(172,106,255,0.1)]'
        )}
      >
        {children}
      </div>
    </div>
  )
}

