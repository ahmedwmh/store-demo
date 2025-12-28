'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Package } from 'lucide-react'

interface ProductImage {
  id: string
  url: string
  alt: string | null
}

interface ProductImageGalleryProps {
  images: ProductImage[]
  productName: string
}

/**
 * Product Image Gallery Component
 * Displays main image with thumbnail navigation
 * Matches Brainwave design system
 */
export function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  if (images.length === 0) {
    return (
      <div className="aspect-square relative bg-gradient-to-br from-n-7 to-n-6 rounded-2xl overflow-hidden border border-n-6 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-n-3 opacity-30 mx-auto mb-4" />
          <p className="font-baloo text-n-4">لا توجد صور</p>
        </div>
      </div>
    )
  }

  const selectedImage = images[selectedImageIndex]

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-square rounded-2xl overflow-hidden border border-n-6 bg-gradient-to-br from-n-7 to-n-6 group">
        <Image
          src={selectedImage.url}
          alt={selectedImage.alt || productName}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Thumbnail Gallery */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedImageIndex(index)}
              className={cn(
                "relative aspect-square rounded-xl overflow-hidden border-2 transition-all duration-300",
                "bg-gradient-to-br from-n-7 to-n-6",
                selectedImageIndex === index
                  ? "border-color-1 shadow-[0_0_20px_rgba(172,106,255,0.3)] scale-105"
                  : "border-n-6 hover:border-n-1/50 hover:scale-102"
              )}
            >
              <Image
                src={image.url}
                alt={image.alt || `${productName} - صورة ${index + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 25vw, 12.5vw"
              />
              {/* Selected Indicator */}
              {selectedImageIndex === index && (
                <div className="absolute inset-0 border-2 border-color-1 rounded-xl pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

