import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getUserDownloads(userId: string) {
  const downloads = await prisma.download.findMany({
    where: { userId },
    include: {
      file: {
        include: {
          product: {
            include: {
              images: {
                orderBy: { order: 'asc' },
                take: 1,
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return downloads
}

export default async function DownloadsPage() {
  const user = await requireAuth()
  const downloads = await getUserDownloads(user.id)

  const activeDownloads = downloads.filter(
    (download) => !download.expiresAt || download.expiresAt > new Date()
  )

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
            <Link href="/orders">
              <Button variant="ghost">طلباتي</Button>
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
          <h2 className="text-3xl font-bold mb-2">المنتجات الرقمية</h2>
          <p className="text-muted-foreground">
            تحميل المنتجات الرقمية التي اشتريتها
          </p>
        </div>

        {activeDownloads.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">
              لا توجد منتجات رقمية متاحة للتحميل
            </p>
            <Link href="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeDownloads.map((download) => (
              <Card key={download.id} className="border-2 hover:border-primary-200 transition-colors">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {download.file.product.images[0] && (
                      <div className="aspect-video relative bg-muted rounded overflow-hidden">
                        <Image
                          src={download.file.product.images[0].url}
                          alt={download.file.product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold mb-1">
                        {download.file.product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {download.file.name}
                      </p>
                      {download.expiresAt && (
                        <p className="text-xs text-muted-foreground mb-2">
                          ينتهي في:{' '}
                          {new Date(download.expiresAt).toLocaleDateString(
                            'ar-SA'
                          )}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        تم التحميل {download.downloadCount} مرة
                      </p>
                    </div>
                    <a
                      href={`/api/downloads/${download.downloadKey}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button className="w-full">تحميل</Button>
                    </a>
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

