'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Section } from '@/components/layout/Section'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'
import { AuthInput } from '@/components/auth/AuthInput'
import { ErrorDisplay } from '@/components/auth/ErrorDisplay'
import { validatePhoneLegacy, validatePassword, validateOTP } from '@/lib/auth-validation'
import Image from 'next/image'

type LoginStep = 'credentials' | 'otp'

export default function LoginPage() {
  const router = useRouter()
  const [step, setStep] = useState<LoginStep>('credentials')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate inputs
      const phoneValidation = validatePhoneLegacy(phone)
      if (!phoneValidation.valid) {
        setError(phoneValidation.errors[0]?.message || 'رقم الهاتف غير صحيح')
        setLoading(false)
        return
      }

      const passwordValidation = validatePassword(password)
      if (!passwordValidation.valid) {
        setError(passwordValidation.errors[0]?.message || 'كلمة المرور غير صحيحة')
        setLoading(false)
        return
      }

      // Verify password and send OTP
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      })

      const data = await response.json()

      if (data.success && data.requiresOTP) {
        setStep('otp')
      } else if (data.success && data.user) {
        router.push('/')
        router.refresh()
      } else {
        setError(data.message || 'رقم الهاتف أو كلمة المرور غير صحيحة')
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

      // Verify OTP and complete login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password, otp }),
      })

      const data = await response.json()

      if (data.success && data.user) {
        router.push('/')
        router.refresh()
      } else {
        setError(data.message || 'رمز التحقق غير صحيح')
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />
      
      <Section className="flex min-h-[calc(100vh-4.75rem)] overflow-hidden lg:min-h-[calc(100vh-5.25rem)]">
        <div className="container relative z-2 max-w-[68rem] m-auto lg:flex lg:justify-between">
          {/* Left Side - Text Content */}
          <div className="max-w-[32.875rem] mx-auto mb-12 text-center md:mb-16 lg:flex lg:flex-col lg:justify-around lg:max-w-[23.75rem] lg:m-0 lg:text-right">
            <h2 className="h2 font-baloo">
              {step === 'credentials' 
                ? 'مرحباً بك مرة أخرى'
                : 'أدخل رمز التحقق'}
            </h2>
            <p className="hidden body-2 mt-4 text-n-4 md:block">
              {step === 'credentials'
                ? 'سجل دخولك للوصول إلى حسابك والاستمتاع بخدماتنا'
                : 'تم إرسال رمز التحقق إلى WhatsApp الخاص بك'}
            </p>
          </div>

          {/* Right Side - Form */}
          <form
            className="relative max-w-[23.5rem] mx-auto p-0.5 bg-conic-gradient rounded-3xl lg:flex-1 lg:max-w-[27.5rem] lg:m-0 xl:mr-12"
            onSubmit={step === 'credentials' ? handleCredentialsSubmit : handleOTPSubmit}
          >
            <div className="px-9 py-10 bg-n-8 rounded-[1.4375rem] lg:px-16 lg:py-[3.25rem]">
              {step === 'credentials' ? (
                <>
                  {/* Phone Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/phone.svg"
                      iconAlt="Phone"
                  type="tel"
                      placeholder="رقم الهاتف"
                  value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  required
                  dir="ltr"
                      error={!!error && error.includes('الهاتف')}
                    />
                  </div>

                  {/* Password Input */}
                  <div className="relative mb-4 lg:mb-5">
                    <AuthInput
                      icon="/images/icons/lock-03.svg"
                      iconAlt="Lock"
                      type="password"
                      placeholder="كلمة المرور"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      error={!!error && error.includes('المرور')}
                />
              </div>

                  {/* Error Display */}
                  {error && <ErrorDisplay message={error} className="mb-4" />}

                  {/* Submit Button */}
                  <BrainwaveButton className="w-full" white type="submit" disabled={loading}>
                    {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
                  </BrainwaveButton>
                </>
          ) : (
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
                        setStep('credentials')
                    setOtp('')
                    setError('')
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

              {/* Link to Register */}
              <div className="mt-10">
                <div className="caption mb-6 text-n-4 text-center">
                  ليس لديك حساب؟
                </div>
                <div className="text-center">
                  <a
                    href="/auth/register"
                    className="button text-n-1/50 transition-colors hover:text-n-1"
                  >
                    إنشاء حساب جديد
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

        {/* Background Decorative Elements */}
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
