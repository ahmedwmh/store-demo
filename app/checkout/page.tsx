'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Section } from '@/components/layout/Section'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'
import { PriceDisplay } from '@/components/products/PriceDisplay'
import { useToast } from '@/hooks/use-toast'
import { ShoppingCart, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'

interface Order {
  id: string
  orderNumber: string
  total: number
  subtotal: number
  shipping: number
  tax: number
  status: string
  items: Array<{
    id: string
    name: string
    quantity: number
    price: number
    total: number
    product: {
      images: Array<{ url: string; alt: string | null }>
    }
  }>
  address: {
    fullName: string
    phone: string
    city: string
    street: string
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const { toast } = useToast()

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [creatingPayment, setCreatingPayment] = useState(false)
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) {
      router.push('/cart')
      return
    }

    fetchOrder()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch order')
      }
      const data = await response.json()
      setOrder(data.order)
    } catch (error) {
      console.error('Error fetching order:', error)
      toast({
        title: 'حدث خطأ',
        description: 'فشل تحميل بيانات الطلب',
        variant: 'destructive',
      })
      router.push('/cart')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePayment = async () => {
    if (!order) return

    setCreatingPayment(true)
    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create payment')
      }

      setPaymentUrl(data.paymentUrl)
      
      // Redirect to payment URL
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl
      }
    } catch (error: any) {
      console.error('Error creating payment:', error)
      toast({
        title: 'حدث خطأ',
        description: error.message || 'فشل إنشاء رابط الدفع',
        variant: 'destructive',
      })
    } finally {
      setCreatingPayment(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-n-8">
        <Header />
        <Section className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-color-1 animate-spin" />
        </Section>
        <Footer />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-n-8">
        <Header />
        <Section className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-color-3 mx-auto mb-4" />
            <p className="font-baloo text-xl text-n-1">الطلب غير موجود</p>
          </div>
        </Section>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />

      <Section className="pt-32 pb-16 lg:pt-40 lg:pb-24" customPaddings>
        <div className="container relative z-2 max-w-[90rem] m-auto">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="font-baloo font-bold text-4xl text-n-1 mb-2">
                إتمام الطلب
              </h1>
              <p className="font-baloo text-n-4">
                رقم الطلب: {order.orderNumber}
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Order Items */}
              <div className="lg:col-span-2 space-y-6">
                {/* Items List */}
                <div className={cn(
                  "p-6 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <h2 className="font-baloo font-bold text-xl text-n-1 mb-4">
                    المنتجات
                  </h2>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 pb-4 border-b border-n-6 last:border-0"
                      >
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-n-7 flex-shrink-0">
                          {item.product.images[0] && (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.images[0].alt || item.name}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-baloo font-semibold text-n-1 mb-1">
                            {item.name}
                          </h3>
                          <p className="font-baloo text-sm text-n-4">
                            الكمية: {item.quantity}
                          </p>
                        </div>
                        <div className="text-left">
                          <PriceDisplay price={item.total} size="md" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address */}
                <div className={cn(
                  "p-6 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <h2 className="font-baloo font-bold text-xl text-n-1 mb-4">
                    عنوان الشحن
                  </h2>
                  <div className="font-baloo text-n-3 space-y-1">
                    <p className="text-n-1 font-semibold">{order.address.fullName}</p>
                    <p>{order.address.street}</p>
                    <p>{order.address.city}</p>
                    <p>{order.address.phone}</p>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="lg:col-span-1">
                <div className={cn(
                  "p-6 rounded-xl border sticky top-24",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <h2 className="font-baloo font-bold text-xl text-n-1 mb-6">
                    ملخص الطلب
                  </h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="font-baloo text-n-4">المجموع الفرعي</span>
                      <PriceDisplay price={order.subtotal} size="sm" />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-baloo text-n-4">الشحن</span>
                      <PriceDisplay price={order.shipping} size="sm" />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-baloo text-n-4">الضريبة</span>
                      <PriceDisplay price={order.tax} size="sm" />
                    </div>
                    <div className="pt-3 border-t border-n-6 flex justify-between items-center">
                      <span className="font-baloo font-bold text-lg text-n-1">الإجمالي</span>
                      <PriceDisplay price={order.total} size="lg" />
                    </div>
                  </div>

                  <BrainwaveButton
                    className="w-full justify-center"
                    white
                    onClick={handleCreatePayment}
                    disabled={creatingPayment || !!paymentUrl}
                  >
                    {creatingPayment ? (
                      <>
                        <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                        جاري التوجيه...
                      </>
                    ) : paymentUrl ? (
                      <>
                        <CheckCircle className="ml-2 h-5 w-5" />
                        تم التوجيه
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="ml-2 h-5 w-5" />
                        إتمام الدفع
                      </>
                    )}
                  </BrainwaveButton>

                  <p className="font-baloo text-xs text-n-4 text-center mt-4">
                    سيتم توجيهك إلى صفحة الدفع الآمنة
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Footer />
    </div>
  )
}

