import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'
import Image from 'next/image'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getProducts() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: {
        orderBy: { order: 'asc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return products
}

export default async function AdminProductsPage() {
  await requireAdmin()
  const products = await getProducts()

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
            <Link href="/admin/products/new">
              <Button>إضافة منتج</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">المنتجات</h2>
            <p className="text-muted-foreground">
              إدارة جميع المنتجات في المتجر
            </p>
          </div>
          <Link href="/admin/products/new">
            <Button>إضافة منتج جديد</Button>
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">لا توجد منتجات</p>
            <Link href="/admin/products/new">
              <Button>إضافة منتج جديد</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="border-2 overflow-hidden hover:border-primary-200 hover:shadow-lg transition-all duration-300">
                <div className="aspect-video relative bg-muted">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.images[0].alt || product.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      لا توجد صورة
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        product.isActive
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-500 text-white'
                      }`}
                    >
                      {product.isActive ? 'نشط' : 'غير نشط'}
                    </span>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                  {product.category && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {product.category.name}
                    </p>
                  )}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold">
                      {formatPrice(Number(product.price))}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {product.type === 'DIGITAL' ? 'رقمي' : 'فيزيائي'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full">
                        تعديل
                      </Button>
                    </Link>
                    <Link href={`/products/${product.id}`} className="flex-1">
                      <Button variant="ghost" className="w-full">
                        عرض
                      </Button>
                    </Link>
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


