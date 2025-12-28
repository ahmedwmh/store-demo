import type { Metadata } from "next"
import { Baloo_2, Sora, Source_Code_Pro, Space_Grotesk } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/providers/ThemeProvider"
import { CurrencyProvider } from "@/contexts/CurrencyContext"

const baloo = Baloo_2({ 
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-baloo",
})

const sora = Sora({
  weight: ["300", "400", "600"],
  subsets: ["latin"],
  display: "block",
  variable: "--font-sora",
})

const code = Source_Code_Pro({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "block",
  variable: "--font-code",
})

const grotesk = Space_Grotesk({
  weight: ["300"],
  subsets: ["latin"],
  display: "block",
  variable: "--font-grotesk",
})

export const metadata: Metadata = {
  title: "TheMind Store - متجر إلكتروني متكامل",
  description: "نظام E-Commerce متكامل لبيع المنتجات الرقمية والفيزيائية",
  icons: {
    icon: [
      { url: "/images/favIcons/favicon.ico" },
      { url: "/images/favIcons/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/images/favIcons/favicon-icon.svg",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${baloo.variable} ${sora.variable} ${code.variable} ${grotesk.variable} font-baloo`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <CurrencyProvider>
            {children}
            <Toaster />
          </CurrencyProvider>
        </ThemeProvider>
        <svg className="block" width={0} height={0}>
          <defs>
            <linearGradient
              id="btn-left"
              x1="50%"
              x2="50%"
              y1="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#89F9E8" />
              <stop offset="100%" stopColor="#FACB7B" />
            </linearGradient>
            <linearGradient
              id="btn-top"
              x1="100%"
              x2="0%"
              y1="50%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#D87CEE" />
              <stop offset="100%" stopColor="#FACB7B" />
            </linearGradient>
            <linearGradient
              id="btn-bottom"
              x1="100%"
              x2="0%"
              y1="50%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#9099FC" />
              <stop offset="100%" stopColor="#89F9E8" />
            </linearGradient>
            <linearGradient
              id="btn-right"
              x1="14.635%"
              x2="14.635%"
              y1="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#9099FC" />
              <stop offset="100%" stopColor="#D87CEE" />
            </linearGradient>
          </defs>
        </svg>
      </body>
    </html>
  )
}

