import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

async function getUserData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      addresses: {
        orderBy: { isDefault: 'desc' },
      },
    },
  })
  return user
}

export default async function ProfilePage() {
  const user = await requireAuth()
  const userData = await getUserData(user.id)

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
            <a href="/products" className="text-sm hover:underline">
              المنتجات
            </a>
            <a href="/profile" className="text-sm hover:underline">
              الملف الشخصي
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
          <h2 className="text-3xl font-bold mb-2">الملف الشخصي</h2>
          <p className="text-muted-foreground">
            إدارة معلوماتك الشخصية وعناوين الشحن
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-2">
            <CardHeader>
              <CardTitle>المعلومات الشخصية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  value={userData?.phone || ''}
                  disabled
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue={userData?.email || ''}
                  placeholder="example@email.com"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">الاسم</Label>
                <Input
                  id="name"
                  defaultValue={userData?.name || ''}
                  placeholder="اسمك الكامل"
                />
              </div>
              <Button>حفظ التغييرات</Button>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle>العناوين</CardTitle>
            </CardHeader>
            <CardContent>
              {userData?.addresses && userData.addresses.length > 0 ? (
                <div className="space-y-4">
                  {userData.addresses.map((address) => (
                    <div
                      key={address.id}
                      className="p-4 border rounded-lg space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{address.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.phone}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.street}, {address.building}
                            {address.apartment && `, ${address.apartment}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.country}
                          </p>
                        </div>
                        {address.isDefault && (
                          <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                            افتراضي
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          تعديل
                        </Button>
                        <Button variant="ghost" size="sm">
                          حذف
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground mb-4">
                  لا توجد عناوين مسجلة
                </p>
              )}
              <Button variant="outline" className="w-full">
                إضافة عنوان جديد
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}


