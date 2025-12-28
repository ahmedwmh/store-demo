import Link from "next/link"
import { ProductCard } from "@/components/products/ProductCard"
import { ArrowLeft } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface Product {
  id: string
  name: string
  nameAr?: string | null
  price: number | string
  comparePrice?: number | string | null
  images: Array<{ url: string; alt?: string | null }>
  type: 'DIGITAL' | 'PHYSICAL'
  category?: { name: string; nameAr?: string | null } | null
  isFeatured: boolean
  variants?: Array<{ price: number | string }>
}

interface ProductSectionProps {
  products: Product[]
  title: string
  description: string
  icon: LucideIcon
  iconColor: string
  href: string
  glowColors: string
}

export function ProductSection({
  products,
  title,
  description,
  icon: Icon,
  iconColor,
  href,
  glowColors,
}: ProductSectionProps) {
  if (products.length === 0) return null

  return (
    <section className="relative overflow-hidden">
      <div className="container relative z-2">
        <div className="flex items-center justify-between mb-12 md:mb-16">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${iconColor}/30 to-${iconColor}/10 flex items-center justify-center border border-${iconColor}/30`}>
                <Icon className={`w-6 h-6 text-${iconColor} ${iconColor === 'color-2' ? 'fill-color-2' : ''}`} strokeWidth={iconColor === 'color-2' ? 0 : undefined} />
              </div>
              <div>
                <h2 className="h2 text-n-1 font-baloo">
                  {title}
                </h2>
                <p className="body-2 text-n-3 mt-2 font-baloo">{description}</p>
              </div>
            </div>
          </div>
          <Link href={href} className="font-baloo">
            <div className="glass px-6 py-3 rounded-xl hover:bg-n-7/50 transition-colors flex items-center gap-2 text-n-1 hover:text-color-1 border border-n-1/10">
              <span className="body-2">عرض الكل</span>
              <ArrowLeft className="w-4 h-4" />
            </div>
          </Link>
        </div>
        
        {/* Subtle Background Glow */}
        <div className={`absolute inset-0 bg-gradient-to-r ${glowColors} blur-3xl opacity-15 -z-10`} />
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => {
            const image = product.images[0]
            const minPrice = product.variants && product.variants.length > 0
              ? Math.min(...product.variants.map(v => Number(v.price)))
              : Number(product.price)
            
            return (
              <div 
                key={product.id} 
                className="group"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <ProductCard
                  id={product.id}
                  name={product.nameAr || product.name}
                  price={minPrice}
                  comparePrice={product.comparePrice ? Number(product.comparePrice) : null}
                  imageUrl={image?.url || null}
                  imageAlt={image?.alt || product.name}
                  type={product.type}
                  category={product.category?.nameAr || product.category?.name || null}
                  isFeatured={product.isFeatured}
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

