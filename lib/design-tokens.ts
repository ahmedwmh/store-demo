// Color Palette - Brainwave Theme
export const colors = {
  // Brainwave Color Palette
  color: {
    1: '#AC6AFF',  // Purple
    2: '#FFC876',  // Orange/Yellow
    3: '#FF776F',  // Red/Orange
    4: '#7ADB78',  // Green
    5: '#858DFF',  // Light Purple
    6: '#FF98E2',  // Pink
  },
  
  // Primary Colors (Purple - Brainwave main)
  primary: {
    50: '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#AC6AFF', // Brainwave purple
    600: '#8B5CF6',
    700: '#7C3AED',
    800: '#6D28D9',
    900: '#5B21B6',
  },
  
  // Secondary Colors (Orange/Yellow - Brainwave accent)
  secondary: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#FFC876', // Brainwave orange/yellow
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },
  
  // Accent Colors (Teal/Cyan)
  accent: {
    50: '#E6F9FE',
    100: '#CCF3FD',
    200: '#99E7FB',
    300: '#66DBF9',
    400: '#33CFF7',
    500: '#00c6fb',
    600: '#009EC9',
    700: '#007697',
    800: '#004F64',
    900: '#002732',
  },
  
  // Neutral Colors (Brainwave n-1 to n-8)
  neutral: {
    1: '#FFFFFF',   // n-1: White
    2: '#CAC6DD',   // n-2: Light gray
    3: '#ADA8C3',   // n-3: Gray
    4: '#757185',   // n-4: Dark gray
    5: '#3F3A52',   // n-5: Dark
    6: '#252134',   // n-6: Very dark
    7: '#15131D',   // n-7: Very very dark
    8: '#0E0C15',   // n-8: Darkest (main background)
  },
  
  // Stroke Colors
  stroke: {
    1: '#26242C',
  },
  
  // Success Colors (Green)
  success: {
    50: '#F5FFE6',
    100: '#EBFFCC',
    200: '#D7FF99',
    300: '#C3FF66',
    400: '#AFFF33',
    500: '#7ADB78', // Brainwave green
    600: '#7EC703',
    700: '#5F9502',
    800: '#3F6401',
    900: '#203200',
  },
  
  // Error Colors
  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#FF776F', // Brainwave red/orange
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },
  
  // Warning Colors
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#FFC876', // Brainwave orange/yellow
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  
  // Text Colors
  text: {
    light: '#FFFFFF',      // n-1
    muted: '#CAC6DD',      // n-2
    subtle: '#ADA8C3',     // n-3
  },
};

// Glass Effect Variants - Brainwave Style
export const glassEffects = {
  light: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  },
  medium: {
    background: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(15px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.3)',
  },
  strong: {
    background: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.4)',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)',
  },
  dark: {
    background: 'rgba(14, 12, 21, 0.4)', // n-8
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.2)',
  },
  cardDark: {
    background: 'rgba(14, 12, 21, 0.6)', // n-8
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
  },
  brainwave: {
    background: 'rgba(14, 12, 21, 0.9)', // n-8 with high opacity
    backdropFilter: 'blur(40px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
  },
};

// Typography
export const typography = {
  fontFamily: {
    sans: 'var(--font-baloo), system-ui, -apple-system, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
  
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem',// 30px
    '4xl': '2.25rem', // 36px
    '5xl': '3rem',    // 48px
  },
  
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
};

// Spacing
export const spacing = {
  0: '0',
  1: '0.25rem',  // 4px
  2: '0.5rem',   // 8px
  3: '0.75rem',  // 12px
  4: '1rem',     // 16px
  5: '1.25rem',  // 20px
  6: '1.5rem',   // 24px
  8: '2rem',     // 32px
  10: '2.5rem',  // 40px
  12: '3rem',    // 48px
  16: '4rem',    // 64px
  20: '5rem',    // 80px
  24: '6rem',    // 96px
  32: '8rem',    // 128px
  40: '10rem',  // 160px
  48: '12rem',  // 192px
  56: '14rem',  // 224px
  64: '16rem',  // 256px
};

// Border Radius
export const borderRadius = {
  none: '0',
  sm: '0.125rem',  // 2px
  base: '0.25rem', // 4px
  md: '0.375rem',  // 6px
  lg: '0.5rem',    // 8px
  xl: '0.75rem',   // 12px
  '2xl': '1rem',   // 16px
  '3xl': '1.5rem', // 24px
  full: '9999px',
};

// Shadows
export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  none: 'none',
  glass: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  glassDark: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
  glow: '0 0 20px rgba(172, 106, 255, 0.5)', // color-1
  glowSecondary: '0 0 20px rgba(255, 200, 118, 0.5)', // color-2
  glowAccent: '0 0 20px rgba(0, 198, 251, 0.5)',
  glowSuccess: '0 0 20px rgba(122, 219, 120, 0.3)', // color-4
};

// Z-Index
export const zIndex = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  10: 10,
  20: 20,
  30: 30,
  40: 40,
  50: 50,
  auto: 'auto',
};

// Transitions
export const transitions = {
  duration: {
    75: '75ms',
    100: '100ms',
    150: '150ms',
    200: '200ms',
    300: '300ms',
    500: '500ms',
    700: '700ms',
    1000: '1000ms',
  },
  timing: {
    linear: 'linear',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// Breakpoints
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// Export all design tokens
export const designTokens = {
  colors,
  glassEffects,
  typography,
  spacing,
  borderRadius,
  shadows,
  zIndex,
  transitions,
  breakpoints,
};
