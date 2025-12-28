'use client'

import Link from "next/link"
import Image from "next/image"

interface Category {
  id: string
  name: string
  nameAr?: string | null
  description?: string | null
  products?: Array<{
    images?: Array<{ url: string }>
  }>
  _count?: {
    products: number
  }
}

interface CategoryGalleryProps {
  categories: Category[]
}

// Card border SVG URLs - using our benefits card designs
const cardBorders = [
  '/images/benefits/card-1.svg',
  '/images/benefits/card-2.svg',
  '/images/benefits/card-3.svg',
  '/images/benefits/card-4.svg',
  '/images/benefits/card-5.svg',
  '/images/benefits/card-6.svg',
]

// Icon URLs - using our benefits icons
const cardIcons = [
  '/images/benefits/icon-1.svg',
  '/images/benefits/icon-2.svg',
  '/images/benefits/icon-3.svg',
  '/images/benefits/icon-4.svg',
  '/images/benefits/icon-1.svg',
  '/images/benefits/icon-2.svg',
]

export function CategoryGallery({ categories }: CategoryGalleryProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => {
          const backgroundUrl = cardBorders[index % cardBorders.length]
          const iconUrl = cardIcons[index % cardIcons.length]
          const productCount = category._count?.products || 0
          const isLight = index % 3 === 0

          return (
            <Link
              key={category.id}
              href={`/products?categoryId=${category.id}`}
              className="group block"
            >
              <div
                className="relative p-0.5 bg-no-repeat bg-[length:100%_100%] h-[22.625rem] w-full transition-transform duration-300 hover:scale-105"
                style={{
                  backgroundImage: `url(${backgroundUrl})`,
                }}
              >
                <div className="relative z-2 flex flex-col h-full p-[2.375rem] pointer-events-none">
                  <h5 className="h5 mb-5 text-n-1 group-hover:text-color-1 transition-colors">
                    {category.nameAr || category.name}
                  </h5>
                  <p className="body-2 mb-6 text-n-3 flex-1">
                    {category.description || `${productCount} منتج متاح في هذه الفئة`}
                  </p>
                  <div className="flex items-center mt-auto">
                    <Image
                      src={iconUrl}
                      width={48}
                      height={48}
                      alt={category.nameAr || category.name}
                      className="flex-shrink-0"
                    />
                    <div className="mr-auto font-code text-xs font-bold text-n-1 uppercase tracking-wider group-hover:text-color-1 transition-colors">
                      اكتشف المزيد
                    </div>
                    <svg
                      className="w-6 h-6 fill-n-1 mr-5 group-hover:fill-color-1 transition-colors"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8.293 5.293a1 1 0 0 1 1.414 0l6 6a1 1 0 0 1 0 1.414l-6 6a1 1 0 0 1-1.414-1.414L13.586 12 8.293 6.707a1 1 0 0 1 0-1.414z" />
                    </svg>
                  </div>
                </div>
                {isLight && (
                  <div className="absolute top-0 left-1/4 w-full aspect-square bg-radial-gradient from-[#28206C] to-[#28206C]/0 to-70% pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                )}
                <div
                  className="absolute inset-0.5 bg-n-8"
                  style={{
                    clipPath: "url(#benefits)",
                  }}
                >
                  <div className="absolute inset-0 opacity-0 transition-opacity hover:opacity-10 group-hover:opacity-10 duration-300">
                    <div className="w-full h-full bg-gradient-to-br from-n-7/50 to-n-6/50"></div>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* SVG Clip Path for cards */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <clipPath id="benefits" clipPathUnits="objectBoundingBox">
            <path d="M0.079,0 h0.756 a0.079,0.083,0,0,1,0.058,0.026 l0.086,0.096 A0.079,0.083,0,0,1,1,0.179 V0.917 c0,0.046,-0.035,0.083,-0.079,0.083 H0.079 c-0.044,0,-0.079,-0.037,-0.079,-0.083 V0.083 C0,0.037,0.035,0,0.079,0" />
          </clipPath>
        </defs>
      </svg>
    </>
  )
}

