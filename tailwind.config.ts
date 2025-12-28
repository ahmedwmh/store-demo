import type { Config } from "tailwindcss"
import { colors } from "./lib/design-tokens"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
	],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        baloo: ["var(--font-baloo)", "system-ui", "sans-serif"],
        code: "var(--font-code)",
        grotesk: "var(--font-grotesk)",
      },
      colors: {
        // Brainwave Color Palette
        color: {
          1: colors.color[1],  // Purple
          2: colors.color[2],  // Orange/Yellow
          3: colors.color[3],  // Red/Orange
          4: colors.color[4],  // Green
          5: colors.color[5],  // Light Purple
          6: colors.color[6],  // Pink
        },
        // Design System Colors
        primary: colors.primary,
        secondary: colors.secondary,
        neutral: colors.neutral,
        success: colors.success,
        error: colors.error,
        warning: colors.warning,
        // Text colors
        text: colors.text,
        // Stroke colors
        stroke: colors.stroke,
        // Neutral colors (n-1 to n-8)
        n: {
          1: colors.neutral[1],
          2: colors.neutral[2],
          3: colors.neutral[3],
          4: colors.neutral[4],
          5: colors.neutral[5],
          6: colors.neutral[6],
          7: colors.neutral[7],
          8: colors.neutral[8],
        },
        // Shadcn UI Colors (for compatibility)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        destructive: {
          DEFAULT: colors.error[500],
          foreground: colors.neutral[1], // Use n-1 (white) instead of neutral[50]
        },
        muted: {
          DEFAULT: colors.neutral[2], // Use n-2 instead of neutral[100]
          foreground: colors.neutral[4], // Use n-4 instead of neutral[600]
        },
        accent: {
          DEFAULT: colors.accent[500],
          foreground: colors.neutral[1],
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      spacing: {
        0.25: "0.0625rem", // 1px - Same as brainwave-landing
        7.5: "1.875rem",
        15: "3.75rem",
      },
      zIndex: {
        1: "1",
        2: "2",
        3: "3",
        4: "4",
        5: "5",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config


