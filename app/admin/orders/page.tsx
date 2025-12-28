import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getOrders() {
  const orders = await prisma.order.findMany({
    include: {
      user: {
        select: {
          name: true,
          phone: true,
        },
      },
      address: {
        select: {
          city: true,
          country: true,
        },
      },
      items: {
        take: 3,
      },
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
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

export default async function AdminOrdersPage() {
  await requireAdmin()
  const orders = await getOrders()

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin/dashboard">
            <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          </Link>
          <nav className="flex gap-4">
            <Link href="/admin/dashboard">
              <Button variant="ghost">الرئيسية</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">الطلبات</h2>
          <p className="text-muted-foreground">
            إدارة جميع الطلبات في المتجر
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">لا توجد طلبات</p>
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
                        {order.user.name || order.user.phone}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString('ar-SA')}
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

                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {order.items.length} منتج
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.address.city}, {order.address.country}
                        </p>
                      </div>
                      <Link href={`/admin/orders/${order.id}`}>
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


