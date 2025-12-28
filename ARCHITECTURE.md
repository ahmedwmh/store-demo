# 🏗️ Architecture & Code Organization

## هيكل المشروع

```
themind-store/
├── app/                          # Next.js App Router
│   ├── (admin)/                  # صفحات لوحة التحكم (محمية)
│   │   ├── dashboard/
│   │   ├── products/
│   │   └── orders/
│   ├── (auth)/                   # صفحات المصادقة
│   │   └── login/
│   ├── (user)/                   # صفحات المستخدم
│   │   ├── profile/
│   │   ├── orders/
│   │   └── downloads/
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── orders/
│   │   └── upload/
│   ├── products/                 # صفحات المنتجات
│   │   ├── page.tsx              # قائمة المنتجات مع بحث وفلاتر
│   │   └── [id]/                 # صفحة تفاصيل المنتج
│   ├── layout.tsx                # Layout الرئيسي
│   └── page.tsx                  # الصفحة الرئيسية
│
├── components/                   # المكونات القابلة لإعادة الاستخدام
│   ├── layout/                   # مكونات التخطيط
│   │   ├── Header.tsx            # Header مع بحث
│   │   └── Footer.tsx            # Footer
│   ├── products/                 # مكونات المنتجات
│   │   ├── ProductCard.tsx       # بطاقة منتج
│   │   └── ProductFilters.tsx   # فلاتر البحث
│   ├── search/                   # مكونات البحث
│   │   └── SearchBar.tsx         # شريط البحث
│   └── ui/                       # مكونات UI أساسية (shadcn/ui)
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── badge.tsx
│       └── select.tsx
│
├── lib/                          # مكتبات مساعدة
│   ├── prisma.ts                 # Prisma Client
│   ├── supabase.ts               # Supabase Client
│   ├── auth.ts                   # نظام المصادقة
│   ├── utils.ts                  # دوال مساعدة
│   ├── design-tokens.ts          # Design System Tokens
│   └── design-utils.ts           # دوال Design System
│
├── prisma/                       # Prisma Schema
│   └── schema.prisma
│
└── public/                       # الملفات الثابتة
    └── images/
        ├── logos/
        └── favIcons/
```

## مبادئ التنظيم

### 1. فصل الاهتمامات (Separation of Concerns)
- **Layout Components**: مكونات التخطيط (Header, Footer)
- **Feature Components**: مكونات الميزات (ProductCard, SearchBar)
- **UI Components**: مكونات UI أساسية قابلة لإعادة الاستخدام

### 2. قابلية إعادة الاستخدام
- جميع المكونات قابلة لإعادة الاستخدام
- Props واضحة ومحددة
- TypeScript للتحقق من الأنواع

### 3. سهولة الصيانة
- ملفات منظمة حسب الوظيفة
- أسماء واضحة ووصفية
- تعليقات عند الحاجة

## المكونات الرئيسية

### Header Component
```tsx
// components/layout/Header.tsx
- يحتوي على Logo
- شريط البحث (Desktop & Mobile)
- Navigation Links
- Responsive Design
```

### ProductCard Component
```tsx
// components/products/ProductCard.tsx
- عرض معلومات المنتج
- صورة المنتج
- السعر والخصومات
- Badges (رقمي، مميز)
- Hover Effects
```

### SearchBar Component
```tsx
// components/search/SearchBar.tsx
- بحث فوري
- Clear button
- URL state management
- Responsive
```

### ProductFilters Component
```tsx
// components/products/ProductFilters.tsx
- فلتر حسب النوع
- فلتر حسب الفئة
- Clear all filters
- URL state management
```

## API Routes

### Products API
```
GET /api/products
  Query Params:
    - search: string
    - type: DIGITAL | PHYSICAL
    - categoryId: string
    - page: number
    - limit: number
    - featured: boolean
```

### Cart API
```
GET /api/cart          - جلب السلة
POST /api/cart         - إضافة منتج
DELETE /api/cart       - حذف منتج
```

### Orders API
```
GET /api/orders        - جلب الطلبات
POST /api/orders       - إنشاء طلب جديد
```

## Design System

### Colors
- Primary (Blue): `primary-50` to `primary-900`
- Secondary (Purple): `secondary-50` to `secondary-900`
- Neutral (Gray): `neutral-50` to `neutral-900`
- Success, Error, Warning

### Typography
- Font: Baloo 2
- Sizes: xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl
- Weights: light, normal, medium, semibold, bold

### Components Style
- Clean borders (border-2)
- Hover effects (hover:border-primary-200)
- Smooth transitions
- No glass effects (removed for cleaner look)

## Best Practices

### 1. Server Components
- استخدام Server Components بشكل افتراضي
- Client Components فقط عند الحاجة (useState, useEffect, etc.)

### 2. Data Fetching
- استخدام Prisma مباشرة في Server Components
- لا fetch في Client Components إلا عند الحاجة

### 3. State Management
- URL state للبحث والفلاتر
- Cookies للجلسات
- Local state للـ UI فقط

### 4. Error Handling
- Try-catch في API routes
- Error boundaries عند الحاجة
- User-friendly error messages

### 5. Performance
- Image optimization مع Next.js Image
- Lazy loading للمكونات
- Code splitting تلقائي

## التطوير المستقبلي

### تحسينات مقترحة
1. **Caching**: إضافة Redis للـ caching
2. **Search**: Elasticsearch للبحث المتقدم
3. **Analytics**: تتبع السلوك والتحليلات
4. **Testing**: Unit & Integration tests
5. **CI/CD**: Automated deployment

### ميزات إضافية
- Wishlist
- Product Reviews
- Recommendations
- Advanced Filters
- Sort Options
- Price Range Filter

