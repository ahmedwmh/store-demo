'use client'

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Section } from "@/components/layout/Section"
import { BrainwaveButton } from "@/components/ui/BrainwaveButton"
import { Generating } from "@/components/effects/Generating"
import { Notification } from "@/components/effects/Notification"
import { Logos } from "@/components/layout/Logos"
import { Package, Home, FileText, Search, Plus } from "lucide-react"

type HeroSectionProps = {
  featuredProduct?: {
    images?: Array<{ url: string }>
    nameAr?: string | null
    name: string
  } | null
}

export function HeroSection({ featuredProduct }: HeroSectionProps) {
  const [mounted, setMounted] = useState(false)
  const parallaxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const icons = [
    { icon: Home, label: 'الرئيسية' },
    { icon: FileText, label: 'المنتجات' },
    { icon: Search, label: 'البحث' },
    { icon: Plus, label: 'إضافة' },
  ]

  return (
    <Section
      className="-mt-[4.75rem] pt-[8.25rem] pb-12 overflow-hidden md:pt-[9.75rem] md:pb-[6.8rem] lg:-mt-[5.25rem] lg:-mb-40 lg:pt-[14.25rem] lg:pb-[16.8rem]"
      crosses
      crossesOffset="lg:translate-y-[5.25rem]"
      customPaddings
    >
      <div className="container relative" ref={parallaxRef}>

        {/* Text Content */}
        <div className="relative z-1 max-w-[62rem] mx-auto mb-[3.875rem] text-center md:mb-20 lg:mb-[6.25rem]">
          <h1 className="h1 mb-6">
            اكتشف مجموعة واسعة من&nbsp;المنتجات&nbsp;مع{" "}
            <span className="inline-block relative">
              TheMind Store
              <svg
                className="absolute top-full left-0 w-full xl:-mt-2"
                width="624"
                height="28"
                viewBox="0 0 624 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M0 14C0 6.26801 6.26801 0 14 0H610C617.732 0 624 6.26801 624 14C624 21.732 617.732 28 610 28H14C6.26801 28 0 21.732 0 14Z"
                  fill="url(#curve-gradient)"
                />
                <defs>
                  <linearGradient id="curve-gradient" x1="0" y1="0" x2="624" y2="0">
                    <stop offset="0%" stopColor="#AC6AFF" />
                    <stop offset="50%" stopColor="#FFC876" />
                    <stop offset="100%" stopColor="#AC6AFF" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          </h1>
          <p className="body-1 max-w-3xl mx-auto mb-6 text-n-2 lg:mb-8">
            تسوق بسهولة وأمان مع تجربة مستخدم استثنائية. اكتشف منتجات رقمية وفيزيائية عالية الجودة
          </p>
          <BrainwaveButton href="/products" white>
            ابدأ التسوق
          </BrainwaveButton>
        </div>

        {/* Product Showcase - Browser Window Style */}
        <div className="relative max-w-[23.25rem] mx-auto md:max-w-5xl xl:mb-24">
          {/* Product Browser Window - In Front */}
          <div className="relative z-1 p-0.5 rounded-2xl bg-conic-gradient">
            <div className="relative bg-n-8 rounded-[0.875rem]">
              {/* Browser Header with Traffic Lights */}
              <div className="h-[1.375rem] bg-[#43435C] rounded-t-[0.875rem] flex items-center gap-1.5 px-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#28CA42]"></div>
              </div>
              {/* Product Image - Using Brainwave Style */}
              <div className="aspect-[33/40] rounded-b-[0.875rem] overflow-hidden md:aspect-[688/490] lg:aspect-[1024/490] bg-n-8">
                <Image
                  className="w-full scale-[1.7] translate-y-[8%] md:scale-[1] md:-translate-y-[10.5%] lg:-translate-y-[23.5%]"
                  src="/images/hero/robot.jpg"
                  width={1024}
                  height={490}
                  alt="TheMind Store"
                  quality={100}
                  priority
                />
              </div>
              {/* Generating Indicator */}
              <Generating className="absolute left-4 right-4 bottom-5 md:left-1/2 md:right-auto md:bottom-8 md:w-[30.5rem] md:-translate-x-1/2" />
              {/* Side Navigation Icons */}
              <ul className="hidden absolute -left-[5.5rem] bottom-[7.625rem] px-1 py-1 bg-[#474060]/40 backdrop-blur border border-n-1/10 rounded-2xl xl:flex flex-col gap-2">
                {icons.map((item, index) => (
                  <li className="p-5 hover:bg-n-7/50 rounded-lg transition-colors cursor-pointer" key={index} title={item.label}>
                    <item.icon className="w-6 h-6 text-n-2" />
                  </li>
                ))}
              </ul>
              {/* Notification Card */}
              <Notification
                className="hidden absolute -right-[5.5rem] bottom-[11.25rem] w-[18.375rem] xl:flex"
                title="منتج جديد"
              />
            </div>
          </div>
          {/* Browser Shadow Layers */}
          <div className="relative z-1 h-6 mx-2.5 bg-[#1B1B2E] shadow-xl rounded-b-[1.25rem] lg:h-6 lg:mx-8"></div>
          <div className="relative z-1 h-6 mx-6 bg-[#1B1B2E]/70 shadow-xl rounded-b-[1.25rem] lg:h-6 lg:mx-20"></div>
          {/* Background Image - Behind Everything */}
          <div className="absolute -top-[54%] left-1/2 w-[234%] -translate-x-1/2 md:-top-[46%] md:w-[138%] lg:-top-[104%]">
            <Image
              className="w-full"
              src="/images/hero/background.jpg"
              width={1440}
              height={1800}
              quality={100}
              alt="Hero Background"
              unoptimized
            />
          </div>
          {/* Concentric Circles with Floating Orbs - Behind Product */}
          <div className="absolute -top-[42.375rem] left-1/2 w-[78rem] aspect-square border border-n-2/5 rounded-full -translate-x-1/2 md:-top-[38.5rem] xl:-top-[32rem]">
            <div className="absolute top-1/2 left-1/2 w-[65.875rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute top-1/2 left-1/2 w-[51.375rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute top-1/2 left-1/2 w-[36.125rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute top-1/2 left-1/2 w-[23.125rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            
            {/* Floating Orbs on Circles - Brainwave Colors */}
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom rotate-[46deg]">
              <div
                className={`w-2 h-2 -ml-1 -mt-36 bg-gradient-to-b from-[#DD734F] to-[#1A1A32] rounded-full transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom -rotate-[56deg]">
              <div
                className={`w-4 h-4 -ml-1 -mt-32 bg-gradient-to-b from-[#DD734F] to-[#1A1A32] rounded-full transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom rotate-[54deg]">
              <div
                className={`hidden w-4 h-4 -ml-1 mt-[12.9rem] bg-gradient-to-b from-[#B9AEDF] to-[#1A1A32] rounded-full xl:block transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom -rotate-[65deg]">
              <div
                className={`w-3 h-3 -ml-1.5 mt-52 bg-gradient-to-b from-[#B9AEDF] to-[#1A1A32] rounded-full transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom -rotate-[85deg]">
              <div
                className={`w-6 h-6 -ml-3 -mt-3 bg-gradient-to-b from-[#88E5BE] to-[#1A1A32] rounded-full transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
            <div className="absolute bottom-1/2 left-1/2 w-0.25 h-1/2 origin-bottom rotate-[70deg]">
              <div
                className={`w-6 h-6 -ml-3 -mt-3 bg-gradient-to-b from-[#88E5BE] to-[#1A1A32] rounded-full transition-transform duration-500 ease-out ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              ></div>
            </div>
          </div>
        </div>

        {/* Logos Section */}
        <Logos className="hidden relative z-10 mt-20 lg:block" />
      </div>

      {/* Decorative Elements - Same as brainwave-landing */}
      <div className="hidden absolute top-[55.25rem] left-10 right-10 h-0.25 bg-n-6 pointer-events-none xl:block"></div>
      <svg
        className="hidden absolute top-[54.9375rem] left-[2.1875rem] z-2 pointer-events-none xl:block"
        width="11"
        height="11"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 1a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1H1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V8a1 1 0 0 1 1-1h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H8a1 1 0 0 1-1-1V1z"
          fill="#ada8c4"
        />
      </svg>
      <svg
        className="hidden absolute top-[54.9375rem] right-[2.1875rem] z-2 pointer-events-none xl:block"
        width="11"
        height="11"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 1a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1H1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V8a1 1 0 0 1 1-1h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H8a1 1 0 0 1-1-1V1z"
          fill="#ada8c4"
        />
      </svg>
    </Section>
  )
}

