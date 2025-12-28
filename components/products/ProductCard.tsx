'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Star, Download, Package } from 'lucide-react'
import { ProductHoverWrapper } from './ProductHoverWrapper'
import { cn } from '@/lib/utils'
import { useCurrency } from '@/contexts/CurrencyContext'

interface ProductCardProps {
  id: string
  name: string
  price: number | string
  comparePrice?: number | string | null
  imageUrl?: string | null
  imageAlt?: string | null
  type: 'DIGITAL' | 'PHYSICAL'
  category?: string | null
  isFeatured?: boolean
}

export function ProductCard({
  id,
  name,
  price,
  comparePrice,
  imageUrl,
  imageAlt,
  type,
  category,
  isFeatured,
}: ProductCardProps) {
  const { format } = useCurrency()
  
  // Convert prices to numbers (assuming prices are stored in IQD)
  const priceInIQD = Number(price)
  const comparePriceInIQD = comparePrice ? Number(comparePrice) : null
  
  // Calculate discount percentage (using IQD values)
  const discountPercentage = comparePriceInIQD 
    ? Math.round(((comparePriceInIQD - priceInIQD) / comparePriceInIQD) * 100)
    : 0
  
  return (
    <Link 
      href={`/products/${id}`} 
      className="block h-full font-baloo"
      prefetch={false}
    >
      <ProductHoverWrapper>
          {/* Subtle Grid Background Pattern */}
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.02] pointer-events-none z-0">
            <div className="w-full h-full bg-grid-white/[0.05]" />
          </div>
          
        {/* Image Container - Enhanced with smooth zoom */}
          <div className="aspect-square relative bg-gradient-to-br from-n-7 to-n-6 overflow-hidden">
            {imageUrl ? (
              <>
                <Image
                  src={imageUrl}
                  alt={imageAlt || name}
                  fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-115"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  loading="lazy"
                />
              {/* Enhanced Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-500 group-hover:from-black/95 group-hover:via-black/40" />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-n-3 bg-gradient-to-br from-n-7 to-n-6">
                <Package className="w-16 h-16 opacity-30" />
              </div>
            )}
            
          {/* Enhanced Badges - Better visibility and hover effects */}
          <div className="absolute top-4 right-4 flex flex-col gap-2.5 z-10">
              {isFeatured && (
                <Badge 
                className={cn(
                  "font-baloo glass bg-gradient-to-br from-color-2/40 to-color-2/15",
                  "border border-color-2/60 text-color-2 backdrop-blur-sm",
                  "px-3.5 py-2 text-xs font-bold",
                  "transition-all duration-300",
                  "group-hover:from-color-2/50 group-hover:to-color-2/20 group-hover:border-color-2/80",
                  "group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(255,200,118,0.4)]"
                )}
                >
                  <Star className="w-3.5 h-3.5 ml-1.5 fill-color-2" />
                  مميز
                </Badge>
              )}
              {type === 'DIGITAL' && (
                <Badge 
                className={cn(
                  "font-baloo glass bg-gradient-to-br from-color-5/40 to-color-5/15",
                  "border border-color-5/60 text-color-5 backdrop-blur-sm",
                  "px-3.5 py-2 text-xs font-bold",
                  "transition-all duration-300",
                  "group-hover:from-color-5/50 group-hover:to-color-5/20 group-hover:border-color-5/80",
                  "group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(133,141,255,0.4)]"
                )}
                >
                  <Download className="w-3.5 h-3.5 ml-1.5" />
                  رقمي
                </Badge>
              )}
              {type === 'PHYSICAL' && (
                <Badge 
                className={cn(
                  "font-baloo glass bg-gradient-to-br from-color-4/40 to-color-4/15",
                  "border border-color-4/60 text-color-4 backdrop-blur-sm",
                  "px-3.5 py-2 text-xs font-bold",
                  "transition-all duration-300",
                  "group-hover:from-color-4/50 group-hover:to-color-4/20 group-hover:border-color-4/80",
                  "group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(122,219,120,0.4)]"
                )}
                >
                  <Package className="w-3.5 h-3.5 ml-1.5" />
                  فيزيائي
                </Badge>
              )}
            </div>

          {/* Enhanced Category Badge - Better visibility */}
            {category && (
            <div className="absolute bottom-4 left-4 z-10">
              <span className={cn(
                "font-baloo px-4 py-2 rounded-xl glass",
                "bg-n-8/90 backdrop-blur-sm border border-n-1/30",
                "text-n-1 text-sm font-semibold",
                "transition-all duration-300",
                "group-hover:bg-n-7/90 group-hover:border-color-1/40",
                "group-hover:text-color-1 group-hover:scale-105",
                "group-hover:shadow-[0_0_10px_rgba(172,106,255,0.3)]"
              )}>
                  {category}
                </span>
              </div>
            )}
          </div>

        {/* Content Section - Enhanced typography and spacing with better alignment */}
          <div className="p-6 flex-1 flex flex-col relative z-10 bg-transparent">
          {/* Product Title - Better alignment and spacing */}
          <h3 className={cn(
            "font-baloo font-bold text-2xl leading-[1.4] mb-4",
            "line-clamp-2 min-h-[3.5rem]",
            "text-n-1 transition-colors duration-300",
            "group-hover:text-color-1"
          )}>
              {name}
            </h3>
            
          {/* Pricing Section - Enhanced layout with better alignment */}
            <div className="mt-auto pt-4 border-t border-n-1/10">
            <div className="flex items-baseline justify-between gap-3">
              {/* Price Section - Left aligned */}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                {/* Current Price - Larger and prominent with smooth transitions */}
                <div className="flex items-baseline gap-2">
                  <span className={cn(
                    "font-baloo text-3xl font-bold text-color-1 leading-tight",
                    "transition-all duration-300",
                    "group-hover:text-color-2 group-hover:scale-[1.02]"
                  )}>
                    {format(priceInIQD)}
                  </span>
                </div>
                {/* Original Price - Better visibility and alignment */}
                  {comparePriceInIQD && (
                    <span className={cn(
                      "font-baloo text-sm text-n-4 line-through font-medium",
                      "transition-opacity duration-300",
                      "group-hover:opacity-70"
                    )}>
                      {format(comparePriceInIQD)}
                    </span>
                  )}
                </div>
              {/* Discount Badge - Right aligned with enhanced hover */}
                {comparePriceInIQD && discountPercentage > 0 && (
                <div className={cn(
                  "px-3 py-1.5 rounded-lg flex-shrink-0",
                  "bg-gradient-to-br from-color-3/25 to-color-3/10",
                  "border border-color-3/30",
                  "transition-all duration-300",
                  "group-hover:from-color-3/35 group-hover:to-color-3/15",
                  "group-hover:border-color-3/50",
                  "group-hover:shadow-[0_0_10px_rgba(255,119,111,0.3)]",
                  "group-hover:scale-110"
                )}>
                    <span className="font-baloo text-sm text-color-3 font-bold">
                      {discountPercentage}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
      </ProductHoverWrapper>
    </Link>
  )
}
