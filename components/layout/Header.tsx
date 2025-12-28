'use client'

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from 'next/link'
import Image from 'next/image'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'
import { SearchBar } from '@/components/search/SearchBar'
import { UserMenu } from '@/components/auth/UserMenu'
import { CurrencySelector } from '@/components/currency/CurrencySelector'
import { disablePageScroll, enablePageScroll } from "scroll-lock"
import { useToast } from '@/hooks/use-toast'

const navigation = [
  { id: '0', title: 'المنتجات', url: '/products' },
  { id: '1', title: 'الفئات', url: '/products' },
  { id: '2', title: 'من نحن', url: '/about' },
]

interface AuthUser {
  id: string
  phone: string
  email: string | null
  name: string | null
  role: 'USER' | 'ADMIN'
}

export function Header() {
  const [openNavigation, setOpenNavigation] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()

  // Fetch user data
  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        setUser(data.user)
      } catch (error) {
        console.error('Error fetching user:', error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [pathname])

  const toggleNavigation = () => {
    if (openNavigation) {
      setOpenNavigation(false)
      enablePageScroll()
    } else {
      setOpenNavigation(true)
      disablePageScroll()
    }
  }

  useEffect(() => {
    enablePageScroll()
    setOpenNavigation(false)
  }, [pathname])

  return (
    <div
      className={`fixed top-0 left-0 z-50 w-full ${
        openNavigation ? "bg-n-8" : "bg-n-8/90 backdrop-blur-sm"
      } border-b border-n-6 lg:bg-n-8/90 lg:backdrop-blur-sm`}
    >
      <div className="flex items-center justify-between lg:justify-start h-[4.75rem] px-5 lg:h-[5.25rem] lg:px-7.5 xl:px-10">
        {/* Mobile Menu Button - Left side (mobile only) */}
        <BrainwaveButton
          className="lg:hidden flex-shrink-0"
          onClick={toggleNavigation}
          px="px-3"
          >
            <svg
              className="overflow-visible"
              width="20"
              height="12"
              viewBox="0 0 20 12"
            >
              <rect
                className="transition-all origin-center"
                y={openNavigation ? "5" : "0"}
                width="20"
                height="2"
                rx="1"
                fill="white"
                transform={`rotate(${openNavigation ? "45" : "0"})`}
              />
              <rect
                className="transition-all origin-center"
                y={openNavigation ? "5" : "10"}
                width="20"
                height="2"
                rx="1"
                fill="white"
                transform={`rotate(${
                  openNavigation ? "-45" : "0"
                })`}
              />
            </svg>
        </BrainwaveButton>

        {/* Logo - Right side on mobile, Left side on desktop */}
        <Link href="/" className="block w-[11.875rem] xl:mr-8 flex-shrink-0 lg:mr-8">
          <Image
            src="/images/logos/logo.svg"
            alt="TheMind Store"
            width={190}
            height={40}
            className="h-7"
            priority
          />
        </Link>

        {/* Navigation */}
        <nav
          className={`${
            openNavigation ? "flex" : "hidden"
          } fixed top-[4.8125rem] left-0 right-0 bottom-0 bg-n-8 lg:static lg:flex lg:mx-auto lg:bg-transparent transition-all duration-300`}
        >
          <div className="relative z-2 flex flex-col items-center justify-center m-auto lg:flex-row w-full lg:w-auto">
            {/* Mobile Navigation Background Decoration - Like brainwave-landing */}
            <div className="absolute inset-0 pointer-events-none lg:hidden">
              <div className="absolute top-1/2 left-1/2 w-[51.375rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2">
                <div className="absolute top-1/2 left-1/2 w-[36.125rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute top-1/2 left-1/2 w-[23.125rem] aspect-square border border-n-2/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
              </div>
              <div className="absolute top-0 left-5 w-0.25 h-full bg-n-6"></div>
              <div className="absolute top-0 right-5 w-0.25 h-full bg-n-6"></div>
              <div className="absolute top-[4.4rem] left-16 w-3 h-3 bg-gradient-to-b from-[#DD734F] to-[#1A1A32] rounded-full"></div>
              <div className="absolute top-[12.6rem] right-16 w-3 h-3 bg-gradient-to-b from-[#B9AEDF] to-[#1A1A32] rounded-full"></div>
              <div className="absolute top-[26.8rem] left-12 w-6 h-6 bg-gradient-to-b from-[#88E5BE] to-[#1A1A32] rounded-full"></div>
            </div>
            {navigation.map((item) => (
              <Link
                key={item.id}
                className={`block relative font-code text-2xl uppercase text-n-1 transition-all duration-300 hover:text-color-1 px-6 py-6 md:py-8 lg:-mr-0.25 lg:text-xs lg:font-semibold ${
                  pathname === item.url
                    ? "z-2 lg:text-n-1 text-color-1"
                    : "lg:text-n-1/50"
                } lg:leading-5 lg:hover:text-n-1 xl:px-12 active:scale-95`}
                href={item.url}
                onClick={() => setOpenNavigation(false)}
              >
                {item.title}
                <div
                  className={`hidden absolute left-0 bottom-0 w-0.25 h-1.5 bg-n-6 lg:block transition-all ${
                    pathname === item.url
                      ? "lg:h-3 lg:bg-n-1"
                      : ""
                  }`}
                ></div>
                <div
                  className={`hidden absolute right-0 bottom-0 w-0.25 h-1.5 bg-n-6 lg:block transition-all ${
                    pathname === item.url
                      ? "lg:h-3 lg:bg-n-1"
                      : ""
                  }`}
                ></div>
              </Link>
            ))}
            
            {/* Mobile Currency Selector */}
            <div className="flex justify-center mt-8 lg:hidden w-full px-6">
              <CurrencySelector />
            </div>
            
            {/* Mobile Auth Buttons or User Menu */}
            {!loading && (
              <div className="flex flex-col gap-4 mt-8 lg:hidden w-full max-w-xs px-6">
                {user ? (
                  <>
                    <div className="w-full px-4 py-3 bg-n-7/50 rounded-lg border border-n-6">
                      <div className="font-baloo font-semibold text-n-1 text-sm">
                        {user.name || 'مستخدم'}
                      </div>
                      <div className="font-baloo text-xs text-n-4 mt-1">
                        {user.phone}
                      </div>
                    </div>
                    <Link
                      href="/user/profile"
                      className="button w-full justify-center text-center"
                      onClick={() => setOpenNavigation(false)}
                    >
                      الملف الشخصي
                    </Link>
                    <Link
                      href="/user/orders"
                      className="button w-full justify-center text-center"
                      onClick={() => setOpenNavigation(false)}
                    >
                      الطلبات
                    </Link>
                    <Link
                      href="/user/downloads"
                      className="button w-full justify-center text-center"
                      onClick={() => setOpenNavigation(false)}
                    >
                      التحميلات
                    </Link>
                    <button
                      onClick={async () => {
                        setIsLoggingOut(true)
                        setOpenNavigation(false)
                        
                        try {
                          const response = await fetch('/api/auth/logout', { method: 'POST' })
                          
                          if (response.ok) {
                            toast({
                              title: 'تم تسجيل الخروج بنجاح',
                              description: 'شكراً لاستخدامك متجرنا، نراك قريباً!',
                              variant: 'default',
                            })
                            
                            setTimeout(() => {
                              router.push('/')
                              router.refresh()
                            }, 500)
                          } else {
                            throw new Error('فشل تسجيل الخروج')
                          }
                        } catch (error) {
                          console.error('Error logging out:', error)
                          toast({
                            title: 'حدث خطأ',
                            description: 'فشل تسجيل الخروج، يرجى المحاولة مرة أخرى',
                            variant: 'destructive',
                          })
                        } finally {
                          setIsLoggingOut(false)
                        }
                      }}
                      disabled={isLoggingOut}
                      className="button w-full justify-center text-color-3 hover:text-color-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoggingOut ? 'جاري تسجيل الخروج...' : 'تسجيل الخروج'}
          </button>
                  </>
                ) : (
                  <>
                    <BrainwaveButton href="/auth/register" className="w-full justify-center" px="px-8">
                      حساب جديد
                    </BrainwaveButton>
                    <BrainwaveButton href="/auth/login" className="w-full justify-center">
                      تسجيل الدخول
                    </BrainwaveButton>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Search Bar - Desktop */}
        <div className="hidden lg:flex flex-1 max-w-2xl mx-8">
          <SearchBar />
        </div>

        {/* Actions - Desktop */}
        <div className="hidden lg:flex flex-shrink-0 gap-4 items-center">
          {/* Currency Selector */}
          <CurrencySelector />
          
          {!loading && (
            <>
              {user ? (
                <UserMenu
                  userName={user.name}
                  userPhone={user.phone}
                />
              ) : (
                <>
                  <Link
                    className="button text-n-1/50 transition-colors hover:text-n-1"
                    href="/auth/register"
                  >
                    حساب جديد
                  </Link>
                  <BrainwaveButton className="flex-shrink-0" href="/auth/login">
                    تسجيل الدخول
                  </BrainwaveButton>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Search Bar - Mobile */}
      {openNavigation && (
        <div className="lg:hidden px-5 pb-6 border-t border-n-6/50 pt-4">
          <SearchBar />
        </div>
      )}
    </div>
  )
}

