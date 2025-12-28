import { designTokens } from './design-tokens'

/**
 * Get color value from design tokens
 */
export function getColor(colorPath: string): string {
  const [category, shade] = colorPath.split('.')
  const colorCategory = designTokens.colors[category as keyof typeof designTokens.colors]
  if (colorCategory && typeof colorCategory === 'object' && shade) {
    return colorCategory[shade as keyof typeof colorCategory] as string
  }
  return colorPath
}

/**
 * Get glass effect classes
 */
export function getGlassClass(variant: 'light' | 'medium' | 'strong' | 'dark' | 'card' | 'cardDark' | 'primary' | 'secondary' = 'light'): string {
  const glassClasses = {
    light: 'glass',
    medium: 'glass-medium',
    strong: 'glass-strong',
    dark: 'glass-dark',
    card: 'glass-card',
    cardDark: 'glass-card-dark',
    primary: 'glass-primary',
    secondary: 'glass-secondary',
  }
  return glassClasses[variant]
}

/**
 * Combine glass class with hover effect
 */
export function getGlassWithHover(variant: 'light' | 'card' = 'light'): string {
  const baseClass = getGlassClass(variant === 'card' ? 'card' : 'light')
  const hoverClass = variant === 'card' ? 'glass-card-hover' : 'glass-hover'
  return `${baseClass} ${hoverClass}`
}

/**
 * Get spacing value
 */
export function getSpacing(size: keyof typeof designTokens.spacing): string {
  return designTokens.spacing[size]
}

/**
 * Get border radius value
 */
export function getBorderRadius(size: keyof typeof designTokens.borderRadius): string {
  return designTokens.borderRadius[size]
}

/**
 * Get shadow value
 */
export function getShadow(size: keyof typeof designTokens.shadows): string {
  return designTokens.shadows[size]
}

/**
 * Get transition duration
 */
export function getTransitionDuration(duration: keyof typeof designTokens.transitions.duration): string {
  return designTokens.transitions.duration[duration]
}

