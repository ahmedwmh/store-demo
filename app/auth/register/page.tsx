'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Section } from '@/components/layout/Section'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'
import { AuthInput } from '@/components/auth/AuthInput'
import { PhoneInput } from '@/components/auth/PhoneInput'
import { ErrorDisplay } from '@/components/auth/ErrorDisplay'
import Image from 'next/image'
import { validateName, validatePhone, validateOTP, validatePassword, validatePasswordConfirm, formatFullPhoneForStorage } from '@/lib/auth-validation'
import { COUNTRIES, type Country } from '@/lib/countries'

type RegisterStep = 'info' | 'otp' | 'password'

/**
 * Register Page Component
 * Supports international phone numbers with country code selection
 * Matches Brainwave landing page design
 */
export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get('redirect') || '/'
  
  const [step, setStep] = useState<RegisterStep>('info')
  // Default: Iraq (IQ)
  const [country, setCountry] = useState<Country>(COUNTRIES.find(c => c.code === 'IQ') || COUNTRIES[0])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [fullPhone, setFullPhone] = useState('') // Store full phone in E.164 format
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate inputs
      const nameValidation = validateName(name)
      if (!nameValidation.valid) {
        setError(nameValidation.errors[0]?.message || 'الاسم غير صحيح')
        setLoading(false)
        return
      }

      // Clean phone number before validation
      const cleanPhoneNumber = phone.replace(/\D/g, '')
      
      // Validate phone number
      const phoneValidation = validatePhone(cleanPhoneNumber, country)
      if (!phoneValidation.valid) {
        setError(phoneValidation.errors[0]?.message || 'رقم الهاتف غير صحيح')
        setLoading(false)
        return
      }

      // Format full phone number with country code (use cleaned phone number)
      const formattedFullPhone = formatFullPhoneForStorage(country, cleanPhoneNumber)
      
      // Store full phone for use in subsequent steps
      setFullPhone(formattedFullPhone)

      // Send OTP
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedFullPhone, countryCode: country.code }),
      })

      const data = await response.json()

      if (data.success) {
        setStep('otp')
      } else {
        setError(data.message || 'فشل إرسال رمز التحقق')
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate OTP
      const otpValidation = validateOTP(otp)
      if (!otpValidation.valid) {
        setError(otpValidation.errors[0]?.message || 'رمز التحقق غير صحيح')
        setLoading(false)
        return
      }

      // Use stored full phone number (from info step)
      if (!fullPhone) {
        setError('حدث خطأ. يرجى المحاولة مرة أخرى من البداية')
        setLoading(false)
        return
      }

      // Verify OTP code only (don't create user yet)
      const response = await fetch('/api/auth/verify-otp-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, code: otp, countryCode: country.code }),
      })

      const data = await response.json()

      if (data.success) {
        setStep('password')
      } else {
        setError(data.message || 'رمز التحقق غير صحيح')
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate passwords
      const passwordValidation = validatePassword(password)
      if (!passwordValidation.valid) {
        setError(passwordValidation.errors[0]?.message || 'كلمة المرور غير صحيحة')
        setLoading(false)
        return
      }

      const confirmPasswordValidation = validatePasswordConfirm(password, confirmPassword)
      if (!confirmPasswordValidation.valid) {
        setError(confirmPasswordValidation.errors[0]?.message || 'تأكيد كلمة المرور غير صحيح')
        setLoading(false)
        return
      }

      // Use stored full phone number (from info step)
      if (!fullPhone) {
        setError('حدث خطأ. يرجى المحاولة مرة أخرى من البداية')
        setLoading(false)
        return
      }

      // Register user with password
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone: fullPhone, otp, password, confirmPassword, countryCode: country.code }),
      })

      const data = await response.json()

      if (data.success && data.user) {
        // Redirect to the original page or home
        router.push(redirectUrl)
        router.refresh()
      } else {
        setError(data.message || 'فشل إنشاء الحساب')
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع')
    } finally {
      setLoading(false)
    }
  }

  const getStepTitle = () => {
    switch (step) {
      case 'info':
        return 'إنشاء حساب جديد'
      case 'otp':
        return 'تحقق من رقم الهاتف'
      case 'password':
        return 'اختر كلمة المرور'
      default:
        return 'إنشاء حساب جديد'
    }
  }

  const getStepDescription = () => {
    switch (step) {
      case 'info':
        return 'ابدأ رحلتك معنا اليوم واستمتع بخدماتنا المميزة'
      case 'otp':
        return 'تم إرسال رمز التحقق إلى WhatsApp الخاص بك'
      case 'password':
        return 'اختر كلمة مرور قوية لحماية حسابك'
      default:
        return ''
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />
      
      <Section className="flex min-h-[calc(100vh-4.8125rem)] overflow-hidden lg:min-h-[calc(100vh-5.3125rem)]">
        <div className="container relative z-2 max-w-[68rem] m-auto lg:flex lg:justify-between">
          {/* Left Side - Text Content */}
          <div className="max-w-[32.875rem] mx-auto mb-12 text-center md:mb-16 lg:flex lg:flex-col lg:justify-around lg:max-w-[23.75rem] lg:m-0 lg:text-right">
            <h2 className="h2 font-baloo">
              {getStepTitle()}
            </h2>
            <p className="hidden body-2 mt-4 text-n-4 md:block">
              {getStepDescription()}
            </p>
          </div>

          {/* Right Side - Form */}
          <form
            className="relative max-w-[23.5rem] mx-auto p-0.25 bg-conic-gradient rounded-3xl lg:flex-1 lg:max-w-[27.5rem] lg:m-0 xl:mr-12"
            onSubmit={
              step === 'info' 
                ? handleInfoSubmit 
                : step === 'otp' 
                ? handleOTPSubmit 
                : handlePasswordSubmit
            }
          >
            <div className="px-9 py-10 bg-n-8 rounded-[1.4375rem] lg:px-16 lg:py-[3.25rem]">
              {step === 'info' && (
                <>
                  {/* Name Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/mail-01.svg"
                      iconAlt="Name"
                      type="text"
                      placeholder="الاسم الكامل"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      error={!!error && error.includes('الاسم')}
                    />
                  </div>

                  {/* Phone Input with Country Selector */}
                  <div className="relative mb-4 lg:mb-5">
                    <PhoneInput
                      icon="/images/icons/phone.svg"
                      iconAlt="Phone"
                      placeholder="رقم الهاتف"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      country={country}
                      onCountryChange={setCountry}
                      required
                      error={!!error && error.includes('الهاتف')}
                    />
                  </div>

                  {/* Error Display */}
                  {error && <ErrorDisplay message={error} className="mb-4" />}

                  {/* Submit Button */}
                  <BrainwaveButton className="w-full" white type="submit" disabled={loading}>
                    {loading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}
                  </BrainwaveButton>
                </>
              )}

              {step === 'otp' && (
                <>
                  {/* OTP Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/mail-01.svg"
                      iconAlt="OTP"
                      type="text"
                      placeholder="رمز التحقق (6 أرقام)"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      required
                      dir="ltr"
                      className="text-center text-2xl tracking-widest"
                      error={!!error}
                    />
                  </div>

                  {/* Error Display */}
                  {error && <ErrorDisplay message={error} className="mb-4" />}

                  {/* Buttons */}
                  <div className="flex gap-3">
                    <BrainwaveButton
                      className="flex-1"
                      type="button"
                      onClick={() => {
                        setStep('info')
                        setOtp('')
                        setError('')
                        // Keep fullPhone and other data when going back
                      }}
                      disabled={loading}
                    >
                      رجوع
                    </BrainwaveButton>
                    <BrainwaveButton className="flex-1" white type="submit" disabled={loading}>
                      {loading ? 'جاري التحقق...' : 'تحقق'}
                    </BrainwaveButton>
                  </div>
                </>
              )}

              {step === 'password' && (
                <>
                  {/* Password Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/lock-03.svg"
                      iconAlt="Password"
                      type="password"
                      placeholder="كلمة المرور"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      error={!!error && error.includes('المرور') && !error.includes('تأكيد')}
                    />
                  </div>

                  {/* Confirm Password Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/lock-03.svg"
                      iconAlt="Confirm Password"
                      type="password"
                      placeholder="تأكيد كلمة المرور"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      error={!!error && error.includes('تأكيد')}
                    />
                  </div>

                  {/* Error Display */}
                  {error && <ErrorDisplay message={error} className="mb-4" />}

                  {/* Buttons */}
                  <div className="flex gap-3">
                    <BrainwaveButton
                      className="flex-1"
                      type="button"
                      onClick={() => {
                        setStep('otp')
                        setPassword('')
                        setConfirmPassword('')
                        setError('')
                      }}
                      disabled={loading}
                    >
                      رجوع
                    </BrainwaveButton>
                    <BrainwaveButton className="flex-1" white type="submit" disabled={loading}>
                      {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
                    </BrainwaveButton>
                  </div>
                </>
              )}

              {/* Link to Login */}
              <div className="mt-10">
                <div className="caption mb-6 text-n-4 text-center">
                  لديك حساب بالفعل؟
                </div>
                <div className="text-center">
                  <a
                    href="/auth/login"
                    className="button text-n-1/50 transition-colors hover:text-n-1"
                  >
                    تسجيل الدخول
                  </a>
                </div>
              </div>
            </div>

            {/* Decorative Elements - Right side */}
            <div className="hidden absolute top-6 -right-12 bottom-6 xl:flex">
              <div className="w-6 bg-[#1B1B2E] rounded-r-3xl"></div>
              <div className="w-6 my-12 bg-[#1B1B2E]/50 rounded-r-3xl"></div>
            </div>
          </form>
        </div>

        {/* Background Image - Same as brainwave-landing (must be last to appear behind everything) */}
        <div className="absolute inset-0">
          <Image
            className="w-full h-full object-cover"
            src="/images/login/background.jpg"
            width={1920}
            height={1080}
            quality={100}
            alt="Background"
          />
        </div>
        
        {/* Background Decorative Elements - Bottom line and crosses */}
        <div className="hidden absolute left-5 right-5 bottom-5 z-4 h-0.25 bg-n-6 pointer-events-none md:block lg:left-7.5 lg:right-7.5 lg:bottom-7.5 xl:left-10 xl:right-10 xl:bottom-10"></div>
        <svg
          className="hidden absolute left-[0.9375rem] bottom-[0.9375rem] z-4 pointer-events-none md:block lg:left-[1.5625rem] lg:bottom-[1.5625rem] xl:left-[2.1875rem] xl:bottom-[2.1875rem]"
          width="11"
          height="11"
          fill="none"
        >
          <path
            d="M7 1a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1H1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V8a1 1 0 0 1 1-1h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H8a1 1 0 0 1-1-1V1z"
            fill="#ada8c4"
          />
        </svg>
        <svg
          className="hidden absolute right-[0.9375rem] bottom-[0.9375rem] z-4 pointer-events-none md:block lg:right-[1.5625rem] lg:bottom-[1.5625rem] xl:right-[2.1875rem] xl:bottom-[2.1875rem]"
          width="11"
          height="11"
          fill="none"
        >
          <path
            d="M7 1a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1H1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V8a1 1 0 0 1 1-1h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H8a1 1 0 0 1-1-1V1z"
            fill="#ada8c4"
          />
        </svg>
      </Section>
    </div>
  )
}

