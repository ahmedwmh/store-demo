/**
 * Unified Theme Configuration - Brainwave Style
 * Based on Brainwave landing page design system
 */

import { colors } from './design-tokens'

// Theme color configurations
export const theme = {
  // Light mode colors
  light: {
    background: {
      base: 'hsl(0, 0%, 100%)',
      muted: 'hsl(243, 244, 246)',
      subtle: 'hsl(249, 250, 251)',
    },
    foreground: {
      base: 'hsl(222.2, 84%, 4.9%)',
      muted: 'hsl(75, 85, 99)',
      subtle: 'hsl(107, 114, 128)',
    },
    glass: {
      light: 'rgba(255, 255, 255, 0.1)',
      medium: 'rgba(255, 255, 255, 0.2)',
      strong: 'rgba(255, 255, 255, 0.3)',
      card: 'rgba(255, 255, 255, 0.7)',
      border: 'rgba(255, 255, 255, 0.2)',
    },
  },
  
  // Dark mode colors (Brainwave style)
  dark: {
    background: {
      base: '#0E0C15',      // n-8: Darkest
      muted: '#15131D',      // n-7
      subtle: '#252134',     // n-6
    },
    foreground: {
      base: '#FFFFFF',       // n-1: White
      muted: '#CAC6DD',      // n-2
      subtle: '#ADA8C3',     // n-3
    },
    glass: {
      light: 'rgba(14, 12, 21, 0.4)', // n-8
      medium: 'rgba(14, 12, 21, 0.6)',
      strong: 'rgba(14, 12, 21, 0.8)',
      card: 'rgba(14, 12, 21, 0.9)',
      border: 'rgba(255, 255, 255, 0.1)',
    },
  },
  
  // Aurora background colors (Brainwave style)
  aurora: {
    light: ['#5227FF', '#7cff67', '#5227FF'],
    dark: ['#3B1FA8', '#5CE64D', '#3B1FA8'],
    primary: ['#AC6AFF', '#FFC876', '#AC6AFF'],      // Purple to Orange
    secondary: ['#FFC876', '#00c6fb', '#FFC876'],   // Orange to Teal
    accent: ['#00c6fb', '#AC6AFF', '#00c6fb'],      // Teal to Purple
    brainwave: ['#AC6AFF', '#FFC876', '#00c6fb'],   // Brainwave gradient
  },
  
  // Glass effect presets (Brainwave style)
  glassPresets: {
    nav: {
      light: 'rgba(255, 255, 255, 0.1)',
      dark: 'rgba(14, 12, 21, 0.9)', // n-8
      blur: 'blur(40px)',
      border: {
        light: 'rgba(255, 255, 255, 0.2)',
        dark: 'rgba(255, 255, 255, 0.1)',
      },
    },
    card: {
      light: 'rgba(255, 255, 255, 0.7)',
      dark: 'rgba(14, 12, 21, 0.9)', // n-8
      blur: 'blur(40px)',
      border: {
        light: 'rgba(255, 255, 255, 0.3)',
        dark: 'rgba(255, 255, 255, 0.1)',
      },
    },
    button: {
      light: 'rgba(255, 255, 255, 0.2)',
      dark: 'rgba(14, 12, 21, 0.8)',
      blur: 'blur(20px)',
      border: {
        light: 'rgba(255, 255, 255, 0.3)',
        dark: 'rgba(255, 255, 255, 0.1)',
      },
    },
    container: {
      light: 'rgba(255, 255, 255, 0.1)',
      dark: 'rgba(14, 12, 21, 0.9)', // n-8
      blur: 'blur(40px)',
      border: {
        light: 'rgba(255, 255, 255, 0.2)',
        dark: 'rgba(255, 255, 255, 0.1)',
      },
    },
  },
  
  // Gradient presets (Brainwave style)
  gradients: {
    primary: 'from-[#AC6AFF] via-[#858DFF] to-[#AC6AFF]',
    secondary: 'from-[#FFC876] via-[#FF776F] to-[#FFC876]',
    accent: 'from-[#00c6fb] via-[#7ADB78] to-[#00c6fb]',
    brainwave: 'from-[#AC6AFF] via-[#FFC876] via-[#00c6fb] to-[#AC6AFF]',
    conic: 'conic-gradient(from 225deg, #FFC876, #79FFF7, #9F53FF, #FF98E2, #FFC876)',
  },
} as const

// Helper functions
export function getGlassStyle(preset: 'nav' | 'card' | 'button' | 'container', mode: 'light' | 'dark' = 'dark') {
  const presetConfig = theme.glassPresets[preset]
  return {
    background: presetConfig[mode],
    backdropFilter: presetConfig.blur,
    WebkitBackdropFilter: presetConfig.blur,
    border: `1px solid ${presetConfig.border[mode]}`,
  }
}

export function getAuroraColors(mode: 'light' | 'dark' | 'primary' | 'secondary' | 'accent' | 'brainwave' = 'brainwave') {
  return theme.aurora[mode]
}

export function getGradientClass(gradient: 'primary' | 'secondary' | 'accent' | 'brainwave' | 'conic' = 'brainwave') {
  return theme.gradients[gradient]
}
