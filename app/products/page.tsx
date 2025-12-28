import { prisma } from '@/lib/prisma'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Section } from '@/components/layout/Section'
import { Heading } from '@/components/layout/Heading'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductFilters } from '@/components/products/ProductFilters'
import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Package } from 'lucide-react'
import { BrainwaveButton } from '@/components/ui/BrainwaveButton'

interface ProductsPageProps {
  searchParams: {
    search?: string
    type?: string
    categoryId?: string
    page?: string
  }
}

async function getProducts(searchParams: ProductsPageProps['searchParams']) {
  const { search, type, categoryId, page = '1' } = searchParams
  const pageNumber = parseInt(page) || 1
  const limit = 12

  const where: any = {
    isActive: true,
  }

  if (type && type !== 'all') {
    where.type = type
  }

  if (categoryId && categoryId !== 'all') {
    where.categoryId = categoryId
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { nameAr: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: {
          orderBy: { order: 'asc' },
          take: 1,
        },
        category: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (pageNumber - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return {
    products,
    pagination: {
      page: pageNumber,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}

async function getCategories() {
  return await prisma.category.findMany({
    where: {
      isActive: true,
      parentId: null,
    },
    orderBy: { order: 'asc' },
  })
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { products, pagination } = await getProducts(searchParams)
  const categories = await getCategories()

  const buildPaginationUrl = (page: number) => {
    const params = new URLSearchParams()
    if (searchParams.search) params.set('search', searchParams.search)
    if (searchParams.type && searchParams.type !== 'all') params.set('type', searchParams.type)
    if (searchParams.categoryId && searchParams.categoryId !== 'all') params.set('categoryId', searchParams.categoryId)
    params.set('page', page.toString())
    return `/products?${params.toString()}`
  }

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />
      
      <main className="flex-1">
        <Section className="overflow-hidden">
          <div className="container relative z-2">
            {/* Header Section */}
            <div className="mb-12 md:mb-16 lg:mb-20">
              {searchParams.search ? (
                <div className="max-w-[50rem] mx-auto text-center">
                  <div className="tagline mb-4">نتائج البحث</div>
                  <h1 className="h1 mb-4">
                    نتائج البحث عن &quot;{searchParams.search}&quot;
                  </h1>
                  <p className="body-1 text-n-2">
                    تم العثور على {pagination.total} منتج
                  </p>
                </div>
              ) : (
                <Heading
                  title="جميع المنتجات"
                  text={`اكتشف مجموعتنا الكاملة من المنتجات الرقمية والفيزيائية عالية الجودة (${pagination.total} منتج)`}
                />
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
              {/* Filters Sidebar */}
              <aside className="lg:col-span-1">
                <Suspense fallback={
                  <div className="glass p-6 rounded-2xl">
                    <div className="animate-pulse space-y-4">
                      <div className="h-6 bg-n-6 rounded w-1/2"></div>
                      <div className="h-10 bg-n-6 rounded"></div>
                      <div className="h-10 bg-n-6 rounded"></div>
                    </div>
                  </div>
                }>
                  <ProductFilters categories={categories} />
                </Suspense>
              </aside>

              {/* Products Grid */}
              <div className="lg:col-span-3">
                {products.length === 0 ? (
                  <div className="glass p-12 md:p-16 rounded-2xl text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-color-1/20 to-color-1/5 flex items-center justify-center">
                      <Package className="w-10 h-10 text-color-1" />
                    </div>
                    <h3 className="h6 mb-4 text-n-1">
                      {searchParams.search 
                        ? `لم يتم العثور على منتجات تطابق "${searchParams.search}"`
                        : 'لا توجد منتجات متاحة حالياً'
                      }
                    </h3>
                    {searchParams.search ? (
                      <p className="body-2 text-n-3 mb-6">
                        جرب البحث بكلمات مختلفة أو تصفح جميع المنتجات
                      </p>
                    ) : null}
                    <Link href="/products">
                      <BrainwaveButton white>
                        تصفح جميع المنتجات
                      </BrainwaveButton>
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Products Grid - Enhanced spacing for better card display */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                      {products.map((product, index) => (
                        <div 
                          key={product.id}
                          className="group"
                          style={{ animationDelay: `${index * 30}ms` }}
                        >
                          <ProductCard
                            id={product.id}
                            name={product.nameAr || product.name}
                            price={Number(product.price)}
                            comparePrice={product.comparePrice ? Number(product.comparePrice) : null}
                            imageUrl={product.images[0]?.url || null}
                            imageAlt={product.images[0]?.alt || product.name}
                            type={product.type}
                            category={product.category?.nameAr || product.category?.name || null}
                            isFeatured={product.isFeatured}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Pagination - Brainwave Style */}
                    {pagination.totalPages > 1 && (
                      <div className="mt-12 flex items-center justify-center gap-2">
                        {/* Previous Button */}
                        {pagination.page > 1 && (
                          <Link
                            href={buildPaginationUrl(pagination.page - 1)}
                            className="glass px-4 py-2 rounded-lg hover:bg-n-7/50 transition-colors flex items-center gap-2 text-n-1 hover:text-color-1"
                          >
                            <ArrowRight className="w-4 h-4" />
                            <span className="body-2">السابق</span>
                          </Link>
                        )}

                        {/* Page Numbers */}
                        <div className="flex items-center gap-2">
                          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                            let pageNum: number
                            
                            if (pagination.totalPages <= 5) {
                              pageNum = i + 1
                            } else if (pagination.page <= 3) {
                              pageNum = i + 1
                            } else if (pagination.page >= pagination.totalPages - 2) {
                              pageNum = pagination.totalPages - 4 + i
                            } else {
                              pageNum = pagination.page - 2 + i
                            }

                            return (
                              <Link
                                key={pageNum}
                                href={buildPaginationUrl(pageNum)}
                                className={`px-4 py-2 rounded-lg transition-all ${
                                  pageNum === pagination.page
                                    ? 'glass bg-gradient-to-br from-color-1/30 to-color-1/10 border border-color-1/50 text-color-1 font-semibold'
                                    : 'glass hover:bg-n-7/50 text-n-2 hover:text-n-1'
                                }`}
                              >
                                <span className="body-2">{pageNum}</span>
                              </Link>
                            )
                          })}
                        </div>

                        {/* Next Button */}
                        {pagination.page < pagination.totalPages && (
                          <Link
                            href={buildPaginationUrl(pagination.page + 1)}
                            className="glass px-4 py-2 rounded-lg hover:bg-n-7/50 transition-colors flex items-center gap-2 text-n-1 hover:text-color-1"
                          >
                            <span className="body-2">التالي</span>
                            <ArrowLeft className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    )}

                    {/* Results Info */}
                    <div className="mt-8 text-center">
                      <p className="body-2 text-n-3">
                        عرض {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} من {pagination.total} منتج
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  )
}
