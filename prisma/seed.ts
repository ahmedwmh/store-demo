import { PrismaClient, UserRole, ProductType, OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client'

// Optional: Try to import storage functions, but don't fail if Supabase is not configured
let uploadImageFromUrl: ((url: string, folder: string, filename: string) => Promise<string>) | null = null
let ensureBucketExists: (() => Promise<void>) | null = null

// Check if Supabase environment variables are available
const hasSupabaseConfig = 
  process.env.NEXT_PUBLIC_SUPABASE_URL && 
  (process.env.SECRET_KEY_STORAGE || process.env.SUPABASE_SERVICE_ROLE_KEY)

if (hasSupabaseConfig) {
  try {
    const storage = require('@/lib/storage')
    uploadImageFromUrl = storage.uploadImageFromUrl
    ensureBucketExists = storage.ensureBucketExists
    console.log('✅ Supabase Storage configured and ready')
  } catch (error) {
    console.error('⚠️  Error loading Supabase storage:', error)
    console.log('⚠️  Will use direct image URLs instead')
  }
} else {
  console.log('⚠️  Supabase storage not configured (missing NEXT_PUBLIC_SUPABASE_URL or SECRET_KEY_STORAGE/SUPABASE_SERVICE_ROLE_KEY)')
  console.log('⚠️  Using direct image URLs instead')
}

// Use DIRECT_URL for seed operations (faster with Supabase connection pooling)
// Falls back to DATABASE_URL if DIRECT_URL is not available
const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('Missing DATABASE_URL or DIRECT_URL environment variable')
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
  log: ['error', 'warn'],
})

async function main() {
  console.log('🌱 Starting seed...')
  console.log(`📡 Using: ${process.env.DIRECT_URL ? 'DIRECT_URL (direct connection)' : 'DATABASE_URL (pooled connection)'}`)

  // Ensure Supabase Storage bucket exists (if available)
  if (ensureBucketExists) {
    console.log('📦 Checking Supabase Storage bucket...')
    try {
      await ensureBucketExists()
    } catch (error) {
      console.error('⚠️  Warning: Could not ensure bucket exists:', error)
      console.log('⚠️  Continuing without bucket check...')
    }
  } else {
    console.log('📦 Using direct image URLs (Supabase storage not configured)')
  }

  // Clear existing data in a transaction for better performance
  console.log('🧹 Cleaning existing data...')
  await prisma.$transaction([
    prisma.download.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.cartItem.deleteMany(),
    prisma.productFile.deleteMany(),
    prisma.productImage.deleteMany(),
    prisma.productVariant.deleteMany(),
    prisma.product.deleteMany(),
    prisma.address.deleteMany(),
    prisma.user.deleteMany(),
    prisma.category.deleteMany(),
    prisma.oTP.deleteMany(),
  ])

  // Create Users
  console.log('👤 Creating users...')
  const admin = await prisma.user.create({
    data: {
      phone: '+1234567890',
      email: 'admin@themind-store.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
      phoneVerified: true,
      emailVerified: new Date(),
    },
  })

  const user1 = await prisma.user.create({
    data: {
      phone: '+1987654321',
      email: 'john.doe@example.com',
      name: 'John Doe',
      role: UserRole.USER,
      phoneVerified: true,
    },
  })

  const user2 = await prisma.user.create({
    data: {
      phone: '+1555555555',
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      role: UserRole.USER,
      phoneVerified: true,
    },
  })

  // Create Categories - Main Categories
  console.log('📁 Creating main categories...')
  const electronics = await prisma.category.create({
    data: {
      name: 'Electronics',
      nameAr: 'إلكترونيات',
      slug: 'electronics',
      description: 'Electronic devices and gadgets',
      order: 1,
    },
  })

  const software = await prisma.category.create({
    data: {
      name: 'Software',
      nameAr: 'برمجيات',
      slug: 'software',
      description: 'Digital software and applications',
      // descriptionAr: 'البرمجيات والتطبيقات الرقمية',
      order: 2,
    },
  })

  const books = await prisma.category.create({
    data: {
      name: 'Books',
      nameAr: 'كتب',
      slug: 'books',
      description: 'Physical and digital books',
      order: 3,
    },
  })

  const courses = await prisma.category.create({
    data: {
      name: 'Online Courses',
      nameAr: 'دورات تدريبية',
      slug: 'courses',
      description: 'Online courses and training programs',
      // descriptionAr: 'الدورات التدريبية والبرامج التعليمية',
      order: 4,
    },
  })

  const templates = await prisma.category.create({
    data: {
      name: 'Templates',
      nameAr: 'قوالب',
      slug: 'templates',
      description: 'Design templates and themes',
      // descriptionAr: 'قوالب التصميم والثيمات',
      order: 5,
    },
  })

  const accessories = await prisma.category.create({
    data: {
      name: 'Accessories',
      nameAr: 'إكسسوارات',
      slug: 'accessories',
      description: 'Electronic accessories and peripherals',
      // descriptionAr: 'الإكسسوارات الإلكترونية والملحقات',
      order: 6,
    },
  })

  // Create Sub-Categories for Electronics
  console.log('📁 Creating sub-categories for Electronics...')
  const smartphones = await prisma.category.create({
    data: {
      name: 'Smartphones',
      nameAr: 'هواتف ذكية',
      slug: 'smartphones',
      description: 'Latest smartphones and mobile devices',
      // descriptionAr: 'أحدث الهواتف الذكية والأجهزة المحمولة',
      parentId: electronics.id,
      order: 1,
    },
  })

  const laptops = await prisma.category.create({
    data: {
      name: 'Laptops',
      nameAr: 'أجهزة كمبيوتر محمولة',
      slug: 'laptops',
      description: 'Laptops and notebooks',
      // descriptionAr: 'أجهزة الكمبيوتر المحمولة والدفاتر',
      parentId: electronics.id,
      order: 2,
    },
  })

  const tablets = await prisma.category.create({
    data: {
      name: 'Tablets',
      nameAr: 'أجهزة لوحية',
      slug: 'tablets',
      description: 'Tablets and e-readers',
      // descriptionAr: 'الأجهزة اللوحية وقارئات الكتب الإلكترونية',
      parentId: electronics.id,
      order: 3,
    },
  })

  // Create Sub-Categories for Software
  console.log('📁 Creating sub-categories for Software...')
  const webApps = await prisma.category.create({
    data: {
      name: 'Web Applications',
      nameAr: 'تطبيقات ويب',
      slug: 'web-applications',
      description: 'Web-based software and applications',
      // descriptionAr: 'البرمجيات والتطبيقات المستندة إلى الويب',
      parentId: software.id,
      order: 1,
    },
  })

  const mobileApps = await prisma.category.create({
    data: {
      name: 'Mobile Apps',
      nameAr: 'تطبيقات موبايل',
      slug: 'mobile-apps',
      description: 'Mobile applications for iOS and Android',
      // descriptionAr: 'تطبيقات الموبايل لأنظمة iOS و Android',
      parentId: software.id,
      order: 2,
    },
  })

  const desktopApps = await prisma.category.create({
    data: {
      name: 'Desktop Software',
      nameAr: 'برامج سطح المكتب',
      slug: 'desktop-software',
      description: 'Desktop applications and tools',
      // descriptionAr: 'تطبيقات سطح المكتب والأدوات',
      parentId: software.id,
      order: 3,
    },
  })

  // Create Sub-Categories for Books
  console.log('📁 Creating sub-categories for Books...')
  const digitalBooks = await prisma.category.create({
    data: {
      name: 'Digital Books',
      nameAr: 'كتب رقمية',
      slug: 'digital-books',
      description: 'E-books and digital publications',
      // descriptionAr: 'الكتب الإلكترونية والمنشورات الرقمية',
      parentId: books.id,
      order: 1,
    },
  })

  const physicalBooks = await prisma.category.create({
    data: {
      name: 'Physical Books',
      nameAr: 'كتب ورقية',
      slug: 'physical-books',
      description: 'Printed books and publications',
      // descriptionAr: 'الكتب المطبوعة والمنشورات',
      parentId: books.id,
      order: 2,
    },
  })

  const audiobooks = await prisma.category.create({
    data: {
      name: 'Audiobooks',
      nameAr: 'كتب صوتية',
      slug: 'audiobooks',
      description: 'Audio books and podcasts',
      // descriptionAr: 'الكتب الصوتية والبودكاست',
      parentId: books.id,
      order: 3,
    },
  })

  // Create Sub-Categories for Courses
  console.log('📁 Creating sub-categories for Courses...')
  const programmingCourses = await prisma.category.create({
    data: {
      name: 'Programming',
      nameAr: 'برمجة',
      slug: 'programming-courses',
      description: 'Programming and coding courses',
      // descriptionAr: 'دورات البرمجة والترميز',
      parentId: courses.id,
      order: 1,
    },
  })

  const designCourses = await prisma.category.create({
    data: {
      name: 'Design',
      nameAr: 'تصميم',
      slug: 'design-courses',
      description: 'Design and creative courses',
      // descriptionAr: 'دورات التصميم والإبداع',
      parentId: courses.id,
      order: 2,
    },
  })

  // Create Sub-Categories for Templates
  console.log('📁 Creating sub-categories for Templates...')
  const webTemplates = await prisma.category.create({
    data: {
      name: 'Web Templates',
      nameAr: 'قوالب ويب',
      slug: 'web-templates',
      description: 'Website templates and themes',
      // descriptionAr: 'قوالب المواقع والثيمات',
      parentId: templates.id,
      order: 1,
    },
  })

  const uiTemplates = await prisma.category.create({
    data: {
      name: 'UI/UX Templates',
      nameAr: 'قوالب واجهة المستخدم',
      slug: 'ui-ux-templates',
      description: 'UI/UX design templates and kits',
      // descriptionAr: 'قوالب ومجموعات تصميم واجهة المستخدم',
      parentId: templates.id,
      order: 2,
    },
  })

  // Create Sub-Categories for Accessories
  console.log('📁 Creating sub-categories for Accessories...')
  const phoneAccessories = await prisma.category.create({
    data: {
      name: 'Phone Accessories',
      nameAr: 'إكسسوارات هواتف',
      slug: 'phone-accessories',
      description: 'Phone cases, chargers, and accessories',
      // descriptionAr: 'أغلفة الهواتف والشواحن والإكسسوارات',
      parentId: accessories.id,
      order: 1,
    },
  })

  const laptopAccessories = await prisma.category.create({
    data: {
      name: 'Laptop Accessories',
      nameAr: 'إكسسوارات كمبيوتر',
      slug: 'laptop-accessories',
      description: 'Laptop bags, mice, keyboards, and more',
      // descriptionAr: 'حقائب الكمبيوتر والفأرة ولوحات المفاتيح والمزيد',
      parentId: accessories.id,
      order: 2,
    },
  })

  // Create Products
  console.log('📦 Creating products...')
  console.log('📸 Uploading product images to Supabase Storage...')

  // Upload images to Supabase Storage
  // High-quality images from Unsplash (free, high resolution - 1600px width, quality 95)
  const imageUrls = {
    template1: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1600&q=95&auto=format&fit=crop',
    template2: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1600&q=95&auto=format&fit=crop',
    ebook: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=95&auto=format&fit=crop',
    macbook1: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1600&q=95&auto=format&fit=crop',
    macbook2: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1600&q=95&auto=format&fit=crop',
    book: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=1600&q=95&auto=format&fit=crop',
    iphone: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1600&q=95&auto=format&fit=crop',
  }

  let uploadedImages: Record<string, string> = {}

  if (uploadImageFromUrl) {
    try {
      console.log('📤 Uploading images to Supabase Storage...')
      uploadedImages.template1 = await uploadImageFromUrl(imageUrls.template1, 'products', 'template-1.jpg')
      uploadedImages.template2 = await uploadImageFromUrl(imageUrls.template2, 'products', 'template-2.jpg')
      uploadedImages.ebook = await uploadImageFromUrl(imageUrls.ebook, 'products', 'ebook-cover.jpg')
      uploadedImages.macbook1 = await uploadImageFromUrl(imageUrls.macbook1, 'products', 'macbook-1.jpg')
      uploadedImages.macbook2 = await uploadImageFromUrl(imageUrls.macbook2, 'products', 'macbook-2.jpg')
      uploadedImages.book = await uploadImageFromUrl(imageUrls.book, 'products', 'clean-code.jpg')
      uploadedImages.iphone = await uploadImageFromUrl(imageUrls.iphone, 'products', 'iphone-1.jpg')
      console.log('✅ All images uploaded successfully!')
    } catch (error) {
      console.error('❌ Error uploading images:', error)
      console.log('⚠️  Using direct URLs instead...')
      // Fallback to direct URLs if upload fails
      uploadedImages = {
        template1: imageUrls.template1,
        template2: imageUrls.template2,
        ebook: imageUrls.ebook,
        macbook1: imageUrls.macbook1,
        macbook2: imageUrls.macbook2,
        book: imageUrls.book,
        iphone: imageUrls.iphone,
      }
    }
  } else {
    console.log('📤 Using direct image URLs (Supabase storage not configured)')
    // Use direct URLs from Unsplash
    uploadedImages = {
      template1: imageUrls.template1,
      template2: imageUrls.template2,
      ebook: imageUrls.ebook,
      macbook1: imageUrls.macbook1,
      macbook2: imageUrls.macbook2,
      book: imageUrls.book,
      iphone: imageUrls.iphone,
    }
  }

  // Use transaction for creating products and related data
  // Set longer timeout for large transaction (5 minutes)
  const productsData = await prisma.$transaction(async (tx) => {
    // Digital Product 1: Premium Design Template
    const templateProduct = await tx.product.create({
    data: {
      name: 'Premium UI Design Template',
      nameAr: 'قالب تصميم واجهة مستخدم مميز',
      slug: 'premium-ui-design-template',
      description: 'A comprehensive UI design template with 50+ screens, components, and assets. Perfect for modern web applications.',
      // descriptionAr: 'قالب تصميم شامل يحتوي على أكثر من 50 شاشة ومكون وأصل. مثالي للتطبيقات الويب الحديثة.',
      type: ProductType.DIGITAL,
      price: 49.99,
      comparePrice: 79.99,
      sku: 'DIG-001',
      stock: 999,
      trackInventory: false,
      isActive: true,
      isFeatured: true,
      categoryId: uiTemplates.id,
    },
  })

    await tx.productImage.createMany({
      data: [
        {
          productId: templateProduct.id,
          url: uploadedImages.template1,
          alt: 'Template Preview 1',
          order: 0,
        },
        {
          productId: templateProduct.id,
          url: uploadedImages.template2,
          alt: 'Template Preview 2',
          order: 1,
        },
      ],
    })

    const templateFile = await tx.productFile.create({
    data: {
      productId: templateProduct.id,
      name: 'premium-ui-template.zip',
      url: '/files/premium-ui-template.zip',
      size: 52428800, // 50MB
      mimeType: 'application/zip',
      isProtected: true,
      downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    },
  })

    // Digital Product 2: E-book
    const ebookProduct = await tx.product.create({
    data: {
      name: 'Complete Guide to Next.js 14',
      nameAr: 'دليل شامل لـ Next.js 14',
      slug: 'complete-guide-nextjs-14',
      description: 'Learn Next.js 14 from scratch with this comprehensive e-book. Includes 300+ pages of tutorials, examples, and best practices.',
      // descriptionAr: 'تعلم Next.js 14 من الصفر مع هذا الكتاب الإلكتروني الشامل. يتضمن أكثر من 300 صفحة من الدروس والأمثلة وأفضل الممارسات.',
      type: ProductType.DIGITAL,
      price: 29.99,
      comparePrice: 39.99,
      sku: 'DIG-002',
      stock: 999,
      trackInventory: false,
      isActive: true,
      isFeatured: true,
      categoryId: digitalBooks.id,
    },
  })

    await tx.productImage.createMany({
      data: [
        {
          productId: ebookProduct.id,
          url: uploadedImages.ebook,
          alt: 'E-book Cover',
          order: 0,
        },
      ],
    })

    const ebookFile = await tx.productFile.create({
    data: {
      productId: ebookProduct.id,
      name: 'complete-guide-nextjs-14.pdf',
      url: '/files/complete-guide-nextjs-14.pdf',
      size: 10485760, // 10MB
      mimeType: 'application/pdf',
      isProtected: true,
      downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    },
  })

    // Physical Product 1: Laptop
    const laptopProduct = await tx.product.create({
    data: {
      name: 'MacBook Pro 16" M3',
      nameAr: 'ماك بوك برو 16 بوصة M3',
      slug: 'macbook-pro-16-m3',
      description: 'Powerful 16-inch MacBook Pro with M3 chip, 32GB RAM, and 1TB SSD. Perfect for professionals and creators.',
      // descriptionAr: 'ماك بوك برو قوي مقاس 16 بوصة مع شريحة M3 وذاكرة 32 جيجابايت وSSD بسعة 1 تيرابايت. مثالي للمحترفين والمبدعين.',
      type: ProductType.PHYSICAL,
      price: 2499.99,
      comparePrice: 2799.99,
      sku: 'PHY-001',
      stock: 15,
      trackInventory: true,
      isActive: true,
      isFeatured: true,
      categoryId: laptops.id,
    },
  })

    await tx.productImage.createMany({
      data: [
        {
          productId: laptopProduct.id,
          url: uploadedImages.macbook1,
          alt: 'MacBook Pro Front',
          order: 0,
        },
        {
          productId: laptopProduct.id,
          url: uploadedImages.macbook2,
          alt: 'MacBook Pro Side',
          order: 1,
        },
      ],
    })

    await tx.productVariant.createMany({
    data: [
      {
        productId: laptopProduct.id,
        name: '32GB RAM / 1TB SSD',
        nameAr: '32 جيجابايت رام / 1 تيرابايت SSD',
        price: 2499.99,
        comparePrice: 2799.99,
        sku: 'PHY-001-32-1TB',
        stock: 8,
        isActive: true,
      },
      {
        productId: laptopProduct.id,
        name: '64GB RAM / 2TB SSD',
        nameAr: '64 جيجابايت رام / 2 تيرابايت SSD',
        price: 3299.99,
        comparePrice: 3599.99,
        sku: 'PHY-001-64-2TB',
        stock: 7,
        isActive: true,
      },
    ],
  })

    // Physical Product 2: Book
    const bookProduct = await tx.product.create({
    data: {
      name: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      nameAr: 'كود نظيف: دليل حرفية البرمجيات الرشيقة',
      slug: 'clean-code-handbook',
      description: 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees.',
      // descriptionAr: 'حتى الكود السيء يمكن أن يعمل. لكن إذا لم يكن الكود نظيفاً، يمكن أن يعطل منظمة التطوير بالكامل.',
      type: ProductType.PHYSICAL,
      price: 45.99,
      comparePrice: 59.99,
      sku: 'PHY-002',
      stock: 50,
      trackInventory: true,
      isActive: true,
      isFeatured: false,
      categoryId: physicalBooks.id,
    },
  })

    await tx.productImage.createMany({
      data: [
        {
          productId: bookProduct.id,
          url: uploadedImages.book,
          alt: 'Clean Code Book Cover',
          order: 0,
        },
      ],
    })

    // Physical Product 3: Smartphone
    const phoneProduct = await tx.product.create({
    data: {
      name: 'iPhone 15 Pro Max',
      nameAr: 'آيفون 15 برو ماكس',
      slug: 'iphone-15-pro-max',
      description: 'Latest iPhone with A17 Pro chip, 256GB storage, and titanium design.',
      // descriptionAr: 'أحدث آيفون مع شريحة A17 Pro وذاكرة 256 جيجابايت وتصميم تيتانيوم.',
      type: ProductType.PHYSICAL,
      price: 1199.99,
      comparePrice: 1299.99,
      sku: 'PHY-003',
      stock: 25,
      trackInventory: true,
      isActive: true,
      isFeatured: true,
      categoryId: smartphones.id,
    },
  })

    await tx.productImage.createMany({
      data: [
        {
          productId: phoneProduct.id,
          url: uploadedImages.iphone,
          alt: 'iPhone 15 Pro Max',
          order: 0,
        },
      ],
    })

    await tx.productVariant.createMany({
    data: [
      {
        productId: phoneProduct.id,
        name: '256GB - Natural Titanium',
        nameAr: '256 جيجابايت - تيتانيوم طبيعي',
        price: 1199.99,
        comparePrice: 1299.99,
        sku: 'PHY-003-256-NT',
        stock: 10,
        isActive: true,
      },
      {
        productId: phoneProduct.id,
        name: '512GB - Natural Titanium',
        nameAr: '512 جيجابايت - تيتانيوم طبيعي',
        price: 1399.99,
        comparePrice: 1499.99,
        sku: 'PHY-003-512-NT',
        stock: 8,
        isActive: true,
      },
      {
        productId: phoneProduct.id,
        name: '1TB - Natural Titanium',
        nameAr: '1 تيرابايت - تيتانيوم طبيعي',
        price: 1599.99,
        comparePrice: 1699.99,
        sku: 'PHY-003-1TB-NT',
        stock: 7,
        isActive: true,
      },
    ],
    })

    // Additional Products - More variety
    // Digital Product 3: Web Template
    const webTemplateProduct = await tx.product.create({
      data: {
        name: 'Modern E-Commerce Website Template',
        nameAr: 'قالب موقع تجارة إلكترونية حديث',
        slug: 'modern-ecommerce-template',
        description: 'Complete e-commerce website template with shopping cart, checkout, and admin panel. Built with Next.js and Tailwind CSS.',
        // descriptionAr: 'قالب موقع تجارة إلكترونية كامل مع سلة التسوق والدفع ولوحة التحكم. مبني بـ Next.js و Tailwind CSS.',
        type: ProductType.DIGITAL,
        price: 79.99,
        comparePrice: 129.99,
        sku: 'DIG-003',
        stock: 999,
        trackInventory: false,
        isActive: true,
        isFeatured: true,
        categoryId: webTemplates.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: webTemplateProduct.id,
          url: uploadedImages.template1,
          alt: 'E-commerce Template',
          order: 0,
        },
      ],
    })

    await tx.productFile.create({
      data: {
        productId: webTemplateProduct.id,
        name: 'ecommerce-template.zip',
        url: '/files/ecommerce-template.zip',
        size: 104857600, // 100MB
        mimeType: 'application/zip',
        isProtected: true,
        downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    })

    // Digital Product 4: Mobile App Template
    const mobileAppProduct = await tx.product.create({
      data: {
        name: 'React Native Mobile App Template',
        nameAr: 'قالب تطبيق موبايل React Native',
        slug: 'react-native-app-template',
        description: 'Professional React Native template with authentication, navigation, and state management. Ready to customize.',
        // descriptionAr: 'قالب React Native احترافي مع المصادقة والتنقل وإدارة الحالة. جاهز للتخصيص.',
        type: ProductType.DIGITAL,
        price: 59.99,
        comparePrice: 99.99,
        sku: 'DIG-004',
        stock: 999,
        trackInventory: false,
        isActive: true,
        isFeatured: false,
        categoryId: mobileApps.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: mobileAppProduct.id,
          url: uploadedImages.template2,
          alt: 'Mobile App Template',
          order: 0,
        },
      ],
    })

    await tx.productFile.create({
      data: {
        productId: mobileAppProduct.id,
        name: 'react-native-template.zip',
        url: '/files/react-native-template.zip',
        size: 52428800, // 50MB
        mimeType: 'application/zip',
        isProtected: true,
        downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    })

    // Digital Product 5: Programming Course
    const programmingCourse = await tx.product.create({
      data: {
        name: 'Complete Full-Stack Development Course',
        nameAr: 'دورة تطوير Full-Stack كاملة',
        slug: 'fullstack-development-course',
        description: 'Master full-stack development with React, Next.js, Node.js, and PostgreSQL. 50+ hours of video content.',
        // descriptionAr: 'أتقن تطوير Full-Stack مع React و Next.js و Node.js و PostgreSQL. أكثر من 50 ساعة من المحتوى المرئي.',
        type: ProductType.DIGITAL,
        price: 199.99,
        comparePrice: 299.99,
        sku: 'DIG-005',
        stock: 999,
        trackInventory: false,
        isActive: true,
        isFeatured: true,
        categoryId: programmingCourses.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: programmingCourse.id,
          url: uploadedImages.ebook,
          alt: 'Programming Course',
          order: 0,
        },
      ],
    })

    await tx.productFile.create({
      data: {
        productId: programmingCourse.id,
        name: 'fullstack-course.zip',
        url: '/files/fullstack-course.zip',
        size: 2147483647, // Max INT4 value (2GB)
        mimeType: 'application/zip',
        isProtected: true,
        downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    })

    // Digital Product 6: Design Course
    const designCourse = await tx.product.create({
      data: {
        name: 'UI/UX Design Masterclass',
        nameAr: 'دورة إتقان تصميم واجهة المستخدم',
        slug: 'ui-ux-design-masterclass',
        description: 'Learn professional UI/UX design from scratch. Includes Figma, prototyping, and user research techniques.',
        // descriptionAr: 'تعلم تصميم واجهة المستخدم الاحترافي من الصفر. يتضمن Figma والنماذج الأولية وتقنيات أبحاث المستخدم.',
        type: ProductType.DIGITAL,
        price: 149.99,
        comparePrice: 249.99,
        sku: 'DIG-006',
        stock: 999,
        trackInventory: false,
        isActive: true,
        isFeatured: false,
        categoryId: designCourses.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: designCourse.id,
          url: uploadedImages.template1,
          alt: 'Design Course',
          order: 0,
        },
      ],
    })

    await tx.productFile.create({
      data: {
        productId: designCourse.id,
        name: 'ui-ux-course.zip',
        url: '/files/ui-ux-course.zip',
        size: 2147483647, // Max INT4 value (2GB)
        mimeType: 'application/zip',
        isProtected: true,
        downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    })

    // Physical Product 4: iPad
    const tabletProduct = await tx.product.create({
      data: {
        name: 'iPad Pro 12.9" M2',
        nameAr: 'آيباد برو 12.9 بوصة M2',
        slug: 'ipad-pro-12-9-m2',
        description: 'Powerful iPad Pro with M2 chip, 256GB storage, and Liquid Retina XDR display.',
        // descriptionAr: 'آيباد برو قوي مع شريحة M2 وذاكرة 256 جيجابايت وشاشة Liquid Retina XDR.',
        type: ProductType.PHYSICAL,
        price: 1099.99,
        comparePrice: 1199.99,
        sku: 'PHY-004',
        stock: 20,
        trackInventory: true,
        isActive: true,
        isFeatured: false,
        categoryId: tablets.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: tabletProduct.id,
          url: uploadedImages.macbook1,
          alt: 'iPad Pro',
          order: 0,
        },
      ],
    })

    await tx.productVariant.createMany({
      data: [
        {
          productId: tabletProduct.id,
          name: '256GB - Space Gray',
          nameAr: '256 جيجابايت - رمادي فاتح',
          price: 1099.99,
          comparePrice: 1199.99,
          sku: 'PHY-004-256-SG',
          stock: 10,
          isActive: true,
        },
        {
          productId: tabletProduct.id,
          name: '512GB - Space Gray',
          nameAr: '512 جيجابايت - رمادي فاتح',
          price: 1299.99,
          comparePrice: 1399.99,
          sku: 'PHY-004-512-SG',
          stock: 10,
          isActive: true,
        },
      ],
    })

    // Physical Product 5: Phone Case
    const phoneCaseProduct = await tx.product.create({
      data: {
        name: 'Premium Leather Phone Case',
        nameAr: 'غلاف هاتف جلد فاخر',
        slug: 'premium-leather-phone-case',
        description: 'Handcrafted leather phone case with card slots. Compatible with iPhone 15 series.',
        // descriptionAr: 'غلاف هاتف جلد مصنوع يدوياً مع جيوب للبطاقات. متوافق مع سلسلة iPhone 15.',
        type: ProductType.PHYSICAL,
        price: 39.99,
        comparePrice: 59.99,
        sku: 'PHY-005',
        stock: 100,
        trackInventory: true,
        isActive: true,
        isFeatured: false,
        categoryId: phoneAccessories.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: phoneCaseProduct.id,
          url: uploadedImages.iphone,
          alt: 'Phone Case',
          order: 0,
        },
      ],
    })

    // Physical Product 6: Laptop Bag
    const laptopBagProduct = await tx.product.create({
      data: {
        name: 'Professional Laptop Backpack',
        nameAr: 'حقيبة كمبيوتر محمول احترافية',
        slug: 'professional-laptop-backpack',
        description: 'Durable laptop backpack with padded compartment for up to 16" laptops. Multiple pockets and USB charging port.',
        // descriptionAr: 'حقيبة كمبيوتر محمول متينة مع حجرة مبطنة لأجهزة الكمبيوتر حتى 16 بوصة. جيوب متعددة ومنفذ شحن USB.',
        type: ProductType.PHYSICAL,
        price: 79.99,
        comparePrice: 99.99,
        sku: 'PHY-006',
        stock: 50,
        trackInventory: true,
        isActive: true,
        isFeatured: false,
        categoryId: laptopAccessories.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: laptopBagProduct.id,
          url: uploadedImages.macbook2,
          alt: 'Laptop Bag',
          order: 0,
        },
      ],
    })

    // Digital Product 7: Audiobook
    const audiobookProduct = await tx.product.create({
      data: {
        name: 'The Art of Clean Code - Audiobook',
        nameAr: 'فن الكود النظيف - كتاب صوتي',
        slug: 'art-of-clean-code-audiobook',
        description: 'Narrated version of the best-selling book about writing clean, maintainable code. 12 hours of audio content.',
        // descriptionAr: 'نسخة مسموعة من الكتاب الأكثر مبيعاً عن كتابة كود نظيف وقابل للصيانة. 12 ساعة من المحتوى الصوتي.',
        type: ProductType.DIGITAL,
        price: 24.99,
        comparePrice: 34.99,
        sku: 'DIG-007',
        stock: 999,
        trackInventory: false,
        isActive: true,
        isFeatured: false,
        categoryId: audiobooks.id,
      },
    })

    await tx.productImage.createMany({
      data: [
        {
          productId: audiobookProduct.id,
          url: uploadedImages.book,
          alt: 'Audiobook',
          order: 0,
        },
      ],
    })

    await tx.productFile.create({
      data: {
        productId: audiobookProduct.id,
        name: 'clean-code-audiobook.zip',
        url: '/files/clean-code-audiobook.zip',
        size: 1073741824, // 1GB (within INT4 limit)
        mimeType: 'application/zip',
        isProtected: true,
        downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    })

    return {
      templateProduct,
      templateFile,
      ebookProduct,
      ebookFile,
      laptopProduct,
      bookProduct,
      phoneProduct,
      webTemplateProduct,
      mobileAppProduct,
      programmingCourse,
      designCourse,
      tabletProduct,
      phoneCaseProduct,
      laptopBagProduct,
      audiobookProduct,
    }
  }, {
    maxWait: 300000, // 5 minutes
    timeout: 300000, // 5 minutes
  })

  const { 
    templateProduct, 
    templateFile, 
    ebookProduct, 
    ebookFile, 
    laptopProduct, 
    bookProduct, 
    phoneProduct,
    webTemplateProduct,
    mobileAppProduct,
    programmingCourse,
    designCourse,
    tabletProduct,
    phoneCaseProduct,
    laptopBagProduct,
    audiobookProduct,
  } = productsData

  // Create Addresses
  console.log('📍 Creating addresses...')
  const address1 = await prisma.address.create({
    data: {
      userId: user1.id,
      fullName: 'John Doe',
      phone: '+1987654321',
      country: 'United States',
      city: 'New York',
      street: '123 Main Street',
      building: 'Apt 4B',
      postalCode: '10001',
      isDefault: true,
    },
  })

  const address2 = await prisma.address.create({
    data: {
      userId: user2.id,
      fullName: 'Jane Smith',
      phone: '+1555555555',
      country: 'United States',
      city: 'Los Angeles',
      street: '456 Oak Avenue',
      building: 'Suite 200',
      postalCode: '90001',
      isDefault: true,
    },
  })

  // Create Cart Items
  console.log('🛒 Creating cart items...')
  await prisma.cartItem.create({
    data: {
      userId: user1.id,
      productId: templateProduct.id,
      quantity: 1,
    },
  })

  await prisma.cartItem.create({
    data: {
      userId: user1.id,
      productId: laptopProduct.id,
      variantId: (await prisma.productVariant.findFirst({
        where: { productId: laptopProduct.id },
      }))?.id,
      quantity: 1,
    },
  })

  await prisma.cartItem.create({
    data: {
      userId: user2.id,
      productId: ebookProduct.id,
      quantity: 2,
    },
  })

  // Create Orders
  console.log('📋 Creating orders...')
  const order1 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-001`,
      userId: user1.id,
      addressId: address1.id,
      status: OrderStatus.DELIVERED,
      subtotal: 49.99,
      shipping: 0,
      tax: 4.50,
      total: 54.49,
      notes: 'Please deliver during business hours',
      deliveredAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    },
  })

  await prisma.orderItem.create({
    data: {
      orderId: order1.id,
      productId: templateProduct.id,
      name: templateProduct.name,
      price: 49.99,
      quantity: 1,
      total: 49.99,
    },
  })

  await prisma.payment.create({
    data: {
      orderId: order1.id,
      amount: 54.49,
      method: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PAID,
      transactionId: `TXN-${Date.now()}-001`,
      paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  })

  // Create download for digital product
  const download1 = await prisma.download.create({
    data: {
      userId: user1.id,
      fileId: templateFile.id,
      orderId: order1.id,
      downloadKey: `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      downloadCount: 2,
      lastDownloadAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  })

  const order2 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-002`,
      userId: user2.id,
      addressId: address2.id,
      status: OrderStatus.PROCESSING,
      subtotal: 59.98,
      shipping: 5.00,
      tax: 5.40,
      total: 70.38,
      notes: 'Gift wrapping requested',
    },
  })

  await prisma.orderItem.create({
    data: {
      orderId: order2.id,
      productId: ebookProduct.id,
      name: ebookProduct.name,
      price: 29.99,
      quantity: 2,
      total: 59.98,
    },
  })

  await prisma.payment.create({
    data: {
      orderId: order2.id,
      amount: 70.38,
      method: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PAID,
      transactionId: `TXN-${Date.now()}-002`,
      paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    },
  })

  const order3 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-003`,
      userId: user1.id,
      addressId: address1.id,
      status: OrderStatus.PENDING,
      subtotal: 2499.99,
      shipping: 25.00,
      tax: 225.00,
      total: 2749.99,
    },
  })

  const laptopVariant = await prisma.productVariant.findFirst({
    where: { productId: laptopProduct.id },
  })

  await prisma.orderItem.create({
    data: {
      orderId: order3.id,
      productId: laptopProduct.id,
      variantId: laptopVariant?.id,
      name: `${laptopProduct.name} - ${laptopVariant?.name}`,
      price: 2499.99,
      quantity: 1,
      total: 2499.99,
    },
  })

  await prisma.payment.create({
    data: {
      orderId: order3.id,
      amount: 2749.99,
      method: PaymentMethod.BANK_TRANSFER,
      status: PaymentStatus.PENDING,
    },
  })

  console.log('✅ Seed completed successfully!')
  console.log(`
📊 Summary:
- Users: 3 (1 admin, 2 regular)
- Main Categories: 6 (Electronics, Software, Books, Courses, Templates, Accessories)
- Sub-Categories: 12
- Total Categories: 18
- Products: 12 (7 digital, 5 physical)
  - Featured Products: 5
  - Regular Products: 7
- Orders: 3
- Cart Items: 3
- Addresses: 2
  `)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Error seeding database:', e)
    await prisma.$disconnect()
    process.exit(1)
  })

