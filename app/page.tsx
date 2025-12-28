import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Section } from "@/components/layout/Section"
import { Heading } from "@/components/layout/Heading"
import { Button } from "@/components/ui/button"
import { HeroSection } from "@/components/home/HeroSection"
import { BenefitsSection } from "@/components/home/BenefitsSection"
import { CategoryGallery } from "@/components/home/CategoryGallery"
import { ProductSection } from "@/components/home/ProductSection"
import { StatsSection } from "@/components/home/StatsSection"
import { FeaturesSection } from "@/components/home/FeaturesSection"
import { HowItWorksSection } from "@/components/home/HowItWorksSection"
import { PaymentMethodsSection } from "@/components/home/PaymentMethodsSection"
import { CTASection } from "@/components/home/CTASection"
import { Star, TrendingUp } from "lucide-react"
import { prisma } from "@/lib/prisma"

async function getHomeData() {
  const [categories, featuredProducts, latestProducts, stats] = await Promise.all([
    prisma.category.findMany({
      where: {
        isActive: true,
        parentId: null,
      },
      include: {
        products: {
          where: { isActive: true },
          take: 1,
          include: {
            images: {
              orderBy: { order: 'asc' },
              take: 1,
            },
          },
        },
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: { order: 'asc' },
      take: 6,
    }),
    
    prisma.product.findMany({
      where: {
        isActive: true,
        isFeatured: true,
      },
      include: {
        category: true,
        images: {
          orderBy: { order: 'asc' },
          take: 1,
        },
        variants: {
          where: { isActive: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    
    prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: true,
        images: {
          orderBy: { order: 'asc' },
          take: 1,
        },
        variants: {
          where: { isActive: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    
    Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
      prisma.category.count({ where: { isActive: true } }),
    ]),
  ])

  return {
    categories,
    featuredProducts,
    latestProducts,
    stats: {
      products: stats[0],
      users: stats[1],
      orders: stats[2],
      categories: stats[3],
    },
  }
}

export default async function HomePage() {
  const { categories, featuredProducts, latestProducts, stats } = await getHomeData()

  // Convert featured product to plain object for client component
  const featuredProductForHero = featuredProducts[0] ? {
    images: featuredProducts[0].images.map(img => ({
      url: img.url,
      alt: img.alt,
    })),
    nameAr: featuredProducts[0].nameAr,
    name: featuredProducts[0].name,
  } : null

  return (
    <div className="min-h-screen flex flex-col bg-n-8">
      <Header />

      <main className="flex-1">
        {/* Hero Section - Brainwave Style */}
        <HeroSection featuredProduct={featuredProductForHero} />

        {/* Stats Section */}
        <Section className="overflow-hidden">
          <StatsSection stats={stats} />
        </Section>

        {/* Categories Section - Gallery Style with Benefits Card Design */}
        {categories.length > 0 && (
          <Section className="overflow-hidden" crosses>
            <div className="container relative z-2">
              <Heading
                title="تصفح الفئات"
                text="اكتشف مجموعتنا المتنوعة من الفئات"
              />
              <CategoryGallery categories={categories} />
            </div>
          </Section>
        )}

        {/* Featured Products Section */}
        {featuredProducts.length > 0 && (
          <Section className="overflow-hidden" crosses>
            <ProductSection
              products={featuredProducts.map(p => ({
                ...p,
                price: Number(p.price),
                comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
                images: p.images.map(img => ({ url: img.url, alt: img.alt })),
                variants: p.variants.map(v => ({ price: Number(v.price) })),
              }))}
              title="المنتجات المميزة"
              description="اخترنا لك الأفضل من مجموعتنا"
              icon={Star}
              iconColor="color-2"
              href="/products?featured=true"
              glowColors="from-color-2/5 via-color-1/5 to-color-5/5"
            />
          </Section>
        )}

        {/* Latest Products Section */}
        {latestProducts.length > 0 && (
          <Section className="overflow-hidden" crosses>
            <ProductSection
              products={latestProducts.map(p => ({
                ...p,
                price: Number(p.price),
                comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
                images: p.images.map(img => ({ url: img.url, alt: img.alt })),
                variants: p.variants.map(v => ({ price: Number(v.price) })),
              }))}
              title="أحدث المنتجات"
              description="اكتشف آخر ما وصلنا"
              icon={TrendingUp}
              iconColor="color-1"
              href="/products"
              glowColors="from-color-1/5 via-color-5/5 to-color-2/5"
            />
          </Section>
        )}

        {/* Features Section */}
        <Section className="overflow-hidden">
          <div className="container relative z-2">
            <Heading
              title="لماذا تختارنا؟"
              text="نقدم لك تجربة تسوق استثنائية مع أفضل الخدمات والمنتجات"
            />
            <FeaturesSection />
          </div>
        </Section>

        {/* Benefits Section - Brainwave Style */}
        <BenefitsSection />

        {/* How It Works Section */}
        <Section className="overflow-hidden" crosses>
          <div className="container relative z-2">
            <Heading
              title="كيفية التسوق"
              text="خطوات بسيطة لتجربة تسوق ممتعة"
            />
            <HowItWorksSection />
          </div>
        </Section>

        {/* Payment Methods Section */}
        <Section className="overflow-hidden">
          <div className="container relative z-2">
            <PaymentMethodsSection />
          </div>
        </Section>

        {/* CTA Section */}
        <Section className="overflow-hidden" crosses>
          <div className="container relative z-2">
            <CTASection />
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  )
}
