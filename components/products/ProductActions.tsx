'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'
import { ShoppingCart, Heart, Share2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { checkAuth, redirectToLogin } from '@/lib/auth-helpers'

interface ProductActionsProps {
  productId: string
  productName: string
  productDescription?: string | null
  productType: 'DIGITAL' | 'PHYSICAL'
  variantId?: string | null
  quantity?: number
}

export function ProductActions({ 
  productId, 
  productName, 
  productDescription,
  productType,
  variantId = null,
  quantity = 1,
}: ProductActionsProps) {
  const router = useRouter()
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [isBuying, setIsBuying] = useState(false)
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)
  const [isCreatingPayment, setIsCreatingPayment] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const { toast } = useToast()

  // Check authentication on mount
  useEffect(() => {
    checkAuth().then(({ authenticated }) => {
      setIsAuthenticated(authenticated)
    })
  }, [])

  const handleAddToCart = async () => {
    // Check authentication first
    const authCheck = await checkAuth()
    if (!authCheck.authenticated) {
      toast({
        title: 'يجب تسجيل الدخول',
        description: 'يجب تسجيل الدخول أولاً لإضافة المنتجات إلى السلة',
        variant: 'default',
      })
      redirectToLogin()
      return
    }

    setIsAddingToCart(true)
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      })

      if (response.ok) {
        toast({
          title: 'تمت الإضافة بنجاح',
          description: 'تم إضافة المنتج إلى السلة',
          variant: 'success',
        })
      } else {
        const data = await response.json()
        
        // Handle authentication error
        if (response.status === 401 && data.requiresAuth) {
          toast({
            title: 'يجب تسجيل الدخول',
            description: data.message || 'يجب تسجيل الدخول أولاً',
            variant: 'default',
          })
          redirectToLogin()
          return
        }
        
        throw new Error(data.message || data.error || 'فشل إضافة المنتج')
      }
    } catch (error: any) {
      // Don't show error if redirecting
      if (error.message?.includes('redirect')) return
      
      toast({
        title: 'حدث خطأ',
        description: error.message || 'فشل إضافة المنتج إلى السلة',
        variant: 'destructive',
      })
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleBuyNow = async () => {
    // Check authentication first
    const authCheck = await checkAuth()
    if (!authCheck.authenticated) {
      toast({
        title: 'يجب تسجيل الدخول',
        description: 'يجب تسجيل الدخول أولاً لإتمام عملية الشراء',
        variant: 'default',
      })
      redirectToLogin()
      return
    }

    setIsBuying(true)
    setIsCreatingOrder(true)
    
    try {
      // For physical products, check for address
      let addressId: string | null = null
      
      if (productType === 'PHYSICAL') {
        // Get user's default address or first address
        const addressesResponse = await fetch('/api/user/addresses')
        
        if (!addressesResponse.ok) {
          const data = await addressesResponse.json()
          if (addressesResponse.status === 401 && data.requiresAuth) {
            toast({
              title: 'يجب تسجيل الدخول',
              description: data.message || 'يجب تسجيل الدخول أولاً',
              variant: 'default',
            })
            redirectToLogin()
            return
          }
          throw new Error(data.error || 'فشل جلب العناوين')
        }
        
        const addressesData = await addressesResponse.json()
        
        if (!addressesData.addresses || addressesData.addresses.length === 0) {
          toast({
            title: 'عنوان الشحن مطلوب',
            description: 'يرجى إضافة عنوان شحن أولاً',
            variant: 'default',
          })
          const returnUrl = window.location.pathname + window.location.search
          window.location.href = `/profile?return=${encodeURIComponent(returnUrl)}`
          return
        }

        const defaultAddress = addressesData.addresses.find((a: any) => a.isDefault) || addressesData.addresses[0]
        addressId = defaultAddress.id
      } else {
        // For digital products, we can use a default address or create a minimal one
        // For now, we'll fetch addresses and use the first one, or create order without address requirement
        const addressesResponse = await fetch('/api/user/addresses')
        if (addressesResponse.ok) {
          const addressesData = await addressesResponse.json()
          if (addressesData.addresses && addressesData.addresses.length > 0) {
            addressId = addressesData.addresses[0].id
          }
        }
      }

      // Create order directly (without adding to cart)
      setIsCreatingOrder(true)
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: addressId || undefined,
          items: [
            {
              productId,
              variantId: variantId || null,
              quantity: quantity,
            },
          ],
          fromCart: false, // Direct purchase, not from cart
        }),
      })

      if (!orderResponse.ok) {
        const data = await orderResponse.json()
        
        // Handle authentication error
        if (orderResponse.status === 401 && data.requiresAuth) {
          toast({
            title: 'يجب تسجيل الدخول',
            description: data.message || 'يجب تسجيل الدخول أولاً',
            variant: 'default',
          })
          redirectToLogin()
          return
        }
        
        throw new Error(data.error || data.message || 'فشل إنشاء الطلب')
      }

      const orderData = await orderResponse.json()
      setIsCreatingOrder(false)
      
      // Create payment link
      setIsCreatingPayment(true)
      try {
        const paymentResponse = await fetch('/api/payment/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: orderData.order.id }),
        })

        const paymentData = await paymentResponse.json()

        if (paymentResponse.ok && paymentData.success && paymentData.paymentUrl) {
          // For digital products: redirect directly to Wayl
          // For physical products: redirect to checkout page first
          if (productType === 'DIGITAL') {
            // Redirect directly to Wayl payment page
            window.location.href = paymentData.paymentUrl
          } else {
            // Redirect to checkout page for physical products
            window.location.href = `/checkout?orderId=${orderData.order.id}`
          }
        } else {
          // If payment creation fails, redirect to checkout page
          toast({
            title: 'تم إنشاء الطلب',
            description: 'سيتم توجيهك لصفحة الدفع',
            variant: 'default',
          })
          window.location.href = `/checkout?orderId=${orderData.order.id}`
        }
      } catch (paymentError) {
        // If payment creation fails, redirect to checkout page
        console.error('Error creating payment:', paymentError)
        window.location.href = `/checkout?orderId=${orderData.order.id}`
      } finally {
        setIsCreatingPayment(false)
      }
    } catch (error: any) {
      // Don't show error if redirecting
      if (error.message?.includes('redirect')) return
      
      toast({
        title: 'حدث خطأ',
        description: error.message || 'فشل إتمام العملية',
        variant: 'destructive',
      })
    } finally {
      setIsBuying(false)
      setIsCreatingOrder(false)
      setIsCreatingPayment(false)
    }
  }

  const handleAddToWishlist = () => {
    // TODO: Implement wishlist functionality
    toast({
      title: 'قريباً',
      description: 'ميزة المفضلة قريباً',
      variant: 'default',
    })
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: productName,
          text: productDescription || '',
          url: window.location.href,
        })
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href)
        toast({
          title: 'تم النسخ',
          description: 'تم نسخ رابط المنتج',
          variant: 'success',
        })
      } catch (error) {
        toast({
          title: 'حدث خطأ',
          description: 'فشل نسخ الرابط',
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <>
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <BrainwaveButton 
          className="flex-1 justify-center" 
          white
          onClick={handleAddToCart}
          disabled={isAddingToCart || isBuying}
        >
          {isAddingToCart ? (
            <>
              <Loader2 className="ml-2 h-5 w-5 animate-spin" />
              جاري الإضافة...
            </>
          ) : (
            <>
              <ShoppingCart className="ml-2 h-5 w-5" />
              أضف إلى السلة
            </>
          )}
        </BrainwaveButton>
        <BrainwaveButton 
          className="flex-1 justify-center"
          onClick={handleBuyNow}
          disabled={isAddingToCart || isBuying}
        >
          {isBuying ? (
            <>
              <Loader2 className="ml-2 h-5 w-5 animate-spin" />
              {isCreatingOrder ? 'جاري إنشاء الطلب...' : isCreatingPayment ? 'جاري التوجيه للدفع...' : 'جاري المعالجة...'}
            </>
          ) : (
            'شراء الآن'
          )}
        </BrainwaveButton>
      </div>

      {/* Secondary Actions */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg",
            "bg-n-7/30 border border-n-6",
            "text-n-1 hover:text-color-1",
            "transition-all duration-300",
            "hover:border-color-1/40 hover:bg-n-7/50"
          )}
          onClick={handleAddToWishlist}
        >
          <Heart className="w-5 h-5" />
          <span className="font-baloo text-sm">المفضلة</span>
        </button>
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg",
            "bg-n-7/30 border border-n-6",
            "text-n-1 hover:text-color-1",
            "transition-all duration-300",
            "hover:border-color-1/40 hover:bg-n-7/50"
          )}
          onClick={handleShare}
        >
          <Share2 className="w-5 h-5" />
          <span className="font-baloo text-sm">مشاركة</span>
        </button>
      </div>
    </>
  )
}

