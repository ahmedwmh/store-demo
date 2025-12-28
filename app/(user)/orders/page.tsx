import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getUserOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: {
                orderBy: { order: 'asc' },
                take: 1,
              },
            },
          },
          variant: true,
        },
      },
      address: true,
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return orders
}

const statusLabels: Record<string, string> = {
  PENDING: 'قيد الانتظار',
  PROCESSING: 'قيد المعالجة',
  SHIPPED: 'تم الشحن',
  DELIVERED: 'تم التسليم',
  CANCELLED: 'ملغي',
  REFUNDED: 'مسترد',
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-500',
  PROCESSING: 'bg-blue-500',
  SHIPPED: 'bg-purple-500',
  DELIVERED: 'bg-green-500',
  CANCELLED: 'bg-red-500',
  REFUNDED: 'bg-gray-500',
}

export default async function OrdersPage() {
  const user = await requireAuth()
  const orders = await getUserOrders(user.id)

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logos/logo.svg"
              alt="TheMind Store"
              width={120}
              height={40}
              className="h-10 w-auto"
            />
          </Link>
          <nav className="flex gap-4">
            <Link href="/products">
              <Button variant="ghost">المنتجات</Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost">الملف الشخصي</Button>
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" className="text-sm hover:underline">
                تسجيل الخروج
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">طلباتي</h2>
          <p className="text-muted-foreground">
            عرض جميع طلباتك السابقة والحالية
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">لا توجد طلبات</p>
            <Link href="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="border-2 hover:border-primary-200 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">
                        طلب #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-left">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-white text-sm ${
                          statusColors[order.status]
                        }`}
                      >
                        {statusLabels[order.status]}
                      </span>
                      <p className="text-lg font-bold mt-2">
                        {formatPrice(Number(order.total))}
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          {item.product.images[0] && (
                            <div className="w-16 h-16 relative bg-muted rounded overflow-hidden">
                              <Image
                                src={item.product.images[0].url}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <p className="font-medium">{item.name}</p>
                            {item.variant && (
                              <p className="text-sm text-muted-foreground">
                                {item.variant.name}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              الكمية: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <p className="font-medium">
                          {formatPrice(Number(item.total))}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {order.address.city}, {order.address.country}
                        </p>
                        {order.items.some(
                          (item) => item.product.type === 'DIGITAL'
                        ) && (
                          <Link
                            href={`/orders/${order.id}/downloads`}
                            className="text-sm text-primary hover:underline"
                          >
                            تحميل المنتجات الرقمية
                          </Link>
                        )}
                      </div>
                      <Link href={`/orders/${order.id}`}>
                        <Button variant="outline">عرض التفاصيل</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

