'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, User, Package, Download, LogOut, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

interface UserMenuProps {
  userName: string | null
  userPhone: string
  className?: string
}

/**
 * User Menu Dropdown Component
 * Displays user menu with profile options
 * Matches Brainwave design system
 */
export function UserMenu({ userName, userPhone, className }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const { toast } = useToast()

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setIsOpen(false)
    
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      
      if (response.ok) {
        toast({
          title: 'تم تسجيل الخروج بنجاح',
          description: 'شكراً لاستخدامك متجرنا، نراك قريباً!',
          variant: 'default',
        })
        
        // Wait a bit for toast to show, then redirect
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
  }

  const displayName = userName || userPhone.replace(/\d(?=\d{4})/g, '*') // Mask phone number

  return (
    <div className={cn('relative', className)} ref={menuRef}>
      {/* User Button with colorful border like other buttons */}
      <div
        className={cn(
          'relative p-0.5 rounded-lg',
          'bg-n-6 transition-all duration-500 ease-out',
          'hover:bg-conic-gradient',
          'hover:shadow-[0_0_20px_rgba(172,106,255,0.3),0_0_40px_rgba(255,200,118,0.2)]'
        )}
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'relative flex items-center gap-2 px-4 py-2',
            'bg-n-8 rounded-[0.4375rem]',
            'font-baloo text-sm text-n-1',
            'transition-all duration-200',
            'outline-none',
            'hover:text-color-1'
          )}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-color-1 to-color-2 flex items-center justify-center">
            <User className="w-4 h-4 text-n-8" />
          </div>
          <span className="hidden xl:block max-w-[8rem] truncate">{displayName}</span>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-n-4 transition-transform duration-200',
              isOpen && 'rotate-180'
            )}
          />
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            'absolute top-full left-0 mt-2 w-56 z-50',
            'bg-n-8 border border-n-6 rounded-xl',
            'shadow-[0_10px_40px_rgba(0,0,0,0.3)]',
            'backdrop-blur-xl overflow-hidden',
            'animate-in fade-in slide-in-from-top-2 duration-200'
          )}
        >
          {/* User Info */}
          <div className="px-4 py-3 border-b border-n-6">
            <div className="font-baloo font-semibold text-n-1 text-sm truncate">
              {userName || 'مستخدم'}
            </div>
            <div className="font-baloo text-xs text-n-4 mt-1 truncate">
              {userPhone}
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <a
              href="/profile"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-n-1 hover:bg-n-7 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <User className="w-4 h-4 text-n-4" />
              <span className="font-baloo">الملف الشخصي</span>
            </a>
            <a
              href="/orders"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-n-1 hover:bg-n-7 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Package className="w-4 h-4 text-n-4" />
              <span className="font-baloo">الطلبات</span>
            </a>
            <a
              href="/downloads"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-n-1 hover:bg-n-7 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Download className="w-4 h-4 text-n-4" />
              <span className="font-baloo">التحميلات</span>
            </a>
          </div>

          {/* Logout Button */}
          <div className="border-t border-n-6 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-color-3 hover:bg-n-7 transition-colors w-full text-right disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-baloo">{isLoggingOut ? 'جاري تسجيل الخروج...' : 'تسجيل الخروج'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

