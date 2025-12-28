import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getStats() {
  const [totalProducts, totalOrders, totalUsers, totalRevenue] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      where: {
        status: {
          in: ['DELIVERED', 'SHIPPED'],
        },
      },
      _sum: {
        total: true,
      },
    }),
  ])

  return {
    totalProducts,
    totalOrders,
    totalUsers,
    totalRevenue: totalRevenue._sum.total ? Number(totalRevenue._sum.total) : 0,
  }
}

export default async function AdminDashboard() {
  const user = await requireAdmin()
  const stats = await getStats()

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <nav className="flex gap-4">
            <a href="/admin/products" className="text-sm hover:underline">
              المنتجات
            </a>
            <a href="/admin/orders" className="text-sm hover:underline">
              الطلبات
            </a>
            <a href="/admin/users" className="text-sm hover:underline">
              المستخدمون
            </a>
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
          <h2 className="text-3xl font-bold mb-2">نظرة عامة</h2>
          <p className="text-muted-foreground">
            مرحباً {user.name || user.phone}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي المنتجات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalProducts}</div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الطلبات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrders}</div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي المستخدمين
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الإيرادات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatPrice(Number(stats.totalRevenue))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle>الطلبات الأخيرة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                عرض الطلبات الأخيرة من لوحة الطلبات
              </p>
              <a
                href="/admin/orders"
                className="text-sm text-primary hover:underline mt-4 inline-block"
              >
                عرض جميع الطلبات →
              </a>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary-200 transition-colors">
            <CardHeader>
              <CardTitle>إدارة المنتجات</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                إضافة وتعديل المنتجات من لوحة المنتجات
              </p>
              <a
                href="/admin/products"
                className="text-sm text-primary hover:underline mt-4 inline-block"
              >
                إدارة المنتجات →
              </a>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}


