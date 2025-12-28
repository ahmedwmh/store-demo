import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Section } from '@/components/layout/Section'
import { Badge } from '@/components/ui/badge'
import { PriceDisplay } from '@/components/products/PriceDisplay'
import { ProductImageGallery } from '@/components/products/ProductImageGallery'
import { ProductActions } from '@/components/products/ProductActions'
import { Star, Download, Package, Check, Truck, Shield, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

async function getProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: {
        orderBy: { order: 'asc' },
      },
      variants: {
        where: { isActive: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  })
  return product
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id)

  if (!product || !product.isActive) {
    notFound()
  }

  // Calculate discount percentage
  const discountPercentage = product.comparePrice 
    ? Math.round(((Number(product.comparePrice) - Number(product.price)) / Number(product.comparePrice)) * 100)
    : 0

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />

      <Section className="pt-32 pb-16 lg:pt-40 lg:pb-24" customPaddings>
        <div className="container relative z-2 max-w-[90rem] m-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-8 text-sm text-n-4 font-baloo">
            <Link href="/" className="hover:text-n-1 transition-colors">
              الرئيسية
            </Link>
            <span>/</span>
            {product.category && (
              <>
                <Link 
                  href={`/products?categoryId=${product.category.id}`}
                  className="hover:text-n-1 transition-colors"
                >
                  {product.category.nameAr || product.category.name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-n-1">{product.nameAr || product.name}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Left Side - Image Gallery */}
            <div className="relative">
              <ProductImageGallery 
                images={product.images}
                productName={product.nameAr || product.name}
              />
            </div>

            {/* Right Side - Product Info */}
            <div className="flex flex-col space-y-6">
              {/* Category & Badges */}
              <div className="flex items-center gap-3 flex-wrap">
                {product.category && (
                  <Link
                    href={`/products?categoryId=${product.category.id}`}
                    className={cn(
                      "font-baloo px-4 py-2 rounded-xl glass",
                      "bg-n-7/50 backdrop-blur-sm border border-n-1/30",
                      "text-n-1 text-sm font-semibold",
                      "transition-all duration-300",
                      "hover:bg-n-6 hover:border-color-1/40",
                      "hover:text-color-1"
                    )}
                  >
                    {product.category.nameAr || product.category.name}
                  </Link>
                )}
                {product.isFeatured && (
                  <Badge 
                    className={cn(
                      "font-baloo glass bg-gradient-to-br from-color-2/40 to-color-2/15",
                      "border border-color-2/60 text-color-2 backdrop-blur-sm",
                      "px-3.5 py-2 text-xs font-bold"
                    )}
                  >
                    <Star className="w-3.5 h-3.5 ml-1.5 fill-color-2" />
                    مميز
                  </Badge>
                )}
                {product.type === 'DIGITAL' && (
                  <Badge 
                    className={cn(
                      "font-baloo glass bg-gradient-to-br from-color-5/40 to-color-5/15",
                      "border border-color-5/60 text-color-5 backdrop-blur-sm",
                      "px-3.5 py-2 text-xs font-bold"
                    )}
                  >
                    <Download className="w-3.5 h-3.5 ml-1.5" />
                    رقمي
                  </Badge>
                )}
                {product.type === 'PHYSICAL' && (
                  <Badge 
                    className={cn(
                      "font-baloo glass bg-gradient-to-br from-color-4/40 to-color-4/15",
                      "border border-color-4/60 text-color-4 backdrop-blur-sm",
                      "px-3.5 py-2 text-xs font-bold"
                    )}
                  >
                    <Package className="w-3.5 h-3.5 ml-1.5" />
                    فيزيائي
                  </Badge>
                )}
              </div>

              {/* Product Title */}
              <div>
                <h1 className="font-baloo font-bold text-4xl lg:text-5xl text-n-1 mb-3 leading-tight">
                  {product.nameAr || product.name}
                </h1>
                {product.name && product.nameAr && product.name !== product.nameAr && (
                  <p className="font-baloo text-xl text-n-4">{product.name}</p>
                )}
              </div>

              {/* Price Section */}
              <div className="space-y-3">
                <div className="flex items-baseline gap-4">
                  <PriceDisplay
                    price={Number(product.price)}
                    comparePrice={product.comparePrice ? Number(product.comparePrice) : null}
                    size="xl"
                  />
                  {discountPercentage > 0 && (
                    <div className={cn(
                      "px-4 py-2 rounded-lg",
                      "bg-gradient-to-br from-color-3/25 to-color-3/10",
                      "border border-color-3/30"
                    )}>
                      <span className="font-baloo text-lg text-color-3 font-bold">
                        خصم {discountPercentage}%
                      </span>
                    </div>
                  )}
                </div>
                {product.type === 'PHYSICAL' && (
                  <p className={cn(
                    "font-baloo text-sm",
                    product.stock > 0 ? "text-color-4" : "text-color-3"
                  )}>
                    {product.stock > 0 
                      ? `✓ متوفر في المخزون (${product.stock} قطعة)`
                      : "✗ غير متوفر حالياً"
                    }
                  </p>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="space-y-3">
                  <h2 className="font-baloo font-bold text-xl text-n-1">الوصف</h2>
                  <p className="font-baloo text-base text-n-3 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Variants */}
              {product.variants.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-baloo font-bold text-xl text-n-1">الخيارات المتاحة</h2>
                  <div className="space-y-3">
                    {product.variants.map((variant) => {
                      const variantDiscount = variant.comparePrice
                        ? Math.round(((Number(variant.comparePrice) - Number(variant.price)) / Number(variant.comparePrice)) * 100)
                        : 0
                      
                      return (
                        <div
                          key={variant.id}
                          className={cn(
                            "relative p-4 rounded-xl border",
                            "bg-n-7/30 backdrop-blur-sm",
                            "border-n-6 transition-all duration-300",
                            "hover:border-color-1/40 hover:bg-n-7/50"
                          )}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="font-baloo font-semibold text-lg text-n-1 mb-1">
                                {variant.nameAr || variant.name}
                              </h3>
                              {variant.nameAr && variant.name && variant.name !== variant.nameAr && (
                                <p className="font-baloo text-sm text-n-4">{variant.name}</p>
                              )}
                              {variant.stock > 0 ? (
                                <p className="font-baloo text-xs text-color-4 mt-2">
                                  متوفر ({variant.stock})
                                </p>
                              ) : (
                                <p className="font-baloo text-xs text-color-3 mt-2">غير متوفر</p>
                              )}
                            </div>
                            <div className="text-left">
                              <PriceDisplay
                                price={Number(variant.price)}
                                comparePrice={variant.comparePrice ? Number(variant.comparePrice) : null}
                                size="md"
                              />
                              {variantDiscount > 0 && (
                                <div className={cn(
                                  "mt-2 px-2 py-1 rounded text-xs",
                                  "bg-color-3/20 text-color-3 font-bold font-baloo"
                                )}>
                                  -{variantDiscount}%
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <ProductActions
                productId={product.id}
                productName={product.nameAr || product.name}
                productDescription={product.description}
                productType={product.type}
              />

              {/* Product Details Card */}
              <div className={cn(
                "p-6 rounded-xl border",
                "bg-n-7/30 backdrop-blur-sm",
                "border-n-6"
              )}>
                <h3 className="font-baloo font-bold text-xl text-n-1 mb-4">تفاصيل المنتج</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-baloo text-sm text-n-4">النوع:</span>
                    <Badge 
                      className={cn(
                        product.type === 'DIGITAL' 
                          ? "bg-color-5/20 text-color-5 border-color-5/40"
                          : "bg-color-4/20 text-color-4 border-color-4/40"
                      )}
                    >
                      {product.type === 'DIGITAL' ? 'منتج رقمي' : 'منتج فيزيائي'}
                    </Badge>
                  </div>
                  {product.type === 'PHYSICAL' && (
                    <div className="flex items-center justify-between">
                      <span className="font-baloo text-sm text-n-4">المخزون:</span>
                      <span className={cn(
                        "font-baloo text-sm font-semibold",
                        product.stock > 0 ? "text-color-4" : "text-color-3"
                      )}>
                        {product.stock > 0 ? `متوفر (${product.stock})` : 'غير متوفر'}
                      </span>
                    </div>
                  )}
                  {product.sku && (
                    <div className="flex items-center justify-between">
                      <span className="font-baloo text-sm text-n-4">رمز المنتج:</span>
                      <span className="font-baloo text-sm font-semibold text-n-1">{product.sku}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Features/Guarantees */}
              <div className="grid grid-cols-2 gap-4">
                <div className={cn(
                  "p-4 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <Truck className="w-6 h-6 text-color-4 mb-2" />
                  <p className="font-baloo text-sm font-semibold text-n-1">شحن سريع</p>
                  <p className="font-baloo text-xs text-n-4 mt-1">توصيل خلال 2-5 أيام</p>
                </div>
                <div className={cn(
                  "p-4 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <Shield className="w-6 h-6 text-color-5 mb-2" />
                  <p className="font-baloo text-sm font-semibold text-n-1">ضمان الجودة</p>
                  <p className="font-baloo text-xs text-n-4 mt-1">ضمان 100% على المنتج</p>
                </div>
                <div className={cn(
                  "p-4 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <RefreshCw className="w-6 h-6 text-color-2 mb-2" />
                  <p className="font-baloo text-sm font-semibold text-n-1">إرجاع سهل</p>
                  <p className="font-baloo text-xs text-n-4 mt-1">إرجاع خلال 14 يوم</p>
                </div>
                <div className={cn(
                  "p-4 rounded-xl border",
                  "bg-n-7/30 backdrop-blur-sm",
                  "border-n-6"
                )}>
                  <Check className="w-6 h-6 text-color-1 mb-2" />
                  <p className="font-baloo text-sm font-semibold text-n-1">منتج أصلي</p>
                  <p className="font-baloo text-xs text-n-4 mt-1">ضمان الأصالة</p>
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
