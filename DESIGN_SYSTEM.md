# 🎨 Design System Documentation

## نظرة عامة

نظام تصميم متكامل مع تأثيرات الزجاج (Glass Effects) وألوان منظمة.

## الألوان (Colors)

### Primary Colors (أزرق)
```tsx
className="bg-primary-500 text-primary-50"
// أو استخدام Tailwind
className="bg-primary-600 hover:bg-primary-700"
```

الألوان المتاحة: `primary-50` إلى `primary-900`

### Secondary Colors (بنفسجي)
```tsx
className="bg-secondary-500 text-white"
```

الألوان المتاحة: `secondary-50` إلى `secondary-900`

### Neutral Colors (رمادي)
```tsx
className="bg-neutral-100 text-neutral-900"
```

الألوان المتاحة: `neutral-50` إلى `neutral-900`

### Success, Error, Warning
```tsx
className="bg-success-500"  // أخضر
className="bg-error-500"    // أحمر
className="bg-warning-500"  // أصفر
```

## تأثيرات الزجاج (Glass Effects)

### الاستخدام الأساسي

```tsx
// تأثير زجاج خفيف
<div className="glass">...</div>

// تأثير زجاج متوسط
<div className="glass-medium">...</div>

// تأثير زجاج قوي
<div className="glass-strong">...</div>

// تأثير زجاج داكن
<div className="glass-dark">...</div>

// بطاقة زجاجية
<div className="glass-card">...</div>

// بطاقة زجاجية داكنة
<div className="glass-card-dark">...</div>

// تأثير زجاج مع لون أساسي
<div className="glass-primary">...</div>

// تأثير زجاج مع لون ثانوي
<div className="glass-secondary">...</div>
```

### مع تأثيرات Hover

```tsx
// تأثير hover للزجاج العادي
<div className="glass glass-hover">...</div>

// تأثير hover للبطاقات
<div className="glass-card glass-card-hover">...</div>
```

### مثال كامل

```tsx
<header className="glass sticky top-0 z-50">
  <nav className="container mx-auto px-4 py-4">
    {/* Navigation content */}
  </nav>
</header>

<Card className="glass-card glass-card-hover">
  <CardContent>
    {/* Card content */}
  </CardContent>
</Card>
```

## استخدام Design Tokens في الكود

### من خلال Design Utils

```tsx
import { getColor, getGlassClass, getGlassWithHover } from '@/lib/design-utils'

// الحصول على لون
const primaryColor = getColor('primary.500')

// الحصول على كلاس زجاج
const glassClass = getGlassClass('card')

// الحصول على كلاس زجاج مع hover
const glassHoverClass = getGlassWithHover('card')
```

### من خلال Design Tokens مباشرة

```tsx
import { designTokens } from '@/lib/design-tokens'

// الوصول للألوان
const primaryColor = designTokens.colors.primary[500]

// الوصول لتأثيرات الزجاج
const glassEffect = designTokens.glassEffects.card

// الوصول للمسافات
const spacing = designTokens.spacing[4] // '1rem'

// الوصول للظلال
const shadow = designTokens.shadows.lg
```

## Typography

```tsx
// استخدام خط Baloo (افتراضي)
<div className="font-baloo">النص</div>

// أحجام الخط
<div className="text-xs">صغير جداً</div>
<div className="text-sm">صغير</div>
<div className="text-base">عادي</div>
<div className="text-lg">كبير</div>
<div className="text-xl">كبير جداً</div>
<div className="text-2xl">كبير جداً جداً</div>
<div className="text-3xl">ضخم</div>
<div className="text-4xl">ضخم جداً</div>
<div className="text-5xl">ضخم جداً جداً</div>

// أوزان الخط
<div className="font-light">خفيف</div>
<div className="font-normal">عادي</div>
<div className="font-medium">متوسط</div>
<div className="font-semibold">شبه عريض</div>
<div className="font-bold">عريض</div>
```

## Spacing

```tsx
// استخدام المسافات
<div className="p-4">Padding 16px</div>
<div className="m-6">Margin 24px</div>
<div className="gap-8">Gap 32px</div>
```

## Border Radius

```tsx
<div className="rounded-sm">صغير</div>
<div className="rounded-md">متوسط</div>
<div className="rounded-lg">كبير</div>
<div className="rounded-xl">كبير جداً</div>
<div className="rounded-2xl">ضخم</div>
<div className="rounded-full">دائري</div>
```

## Shadows

```tsx
<div className="shadow-sm">ظل صغير</div>
<div className="shadow-md">ظل متوسط</div>
<div className="shadow-lg">ظل كبير</div>
<div className="shadow-xl">ظل كبير جداً</div>
<div className="shadow-2xl">ظل ضخم</div>
```

## أمثلة عملية

### Header مع تأثير زجاج

```tsx
<header className="glass sticky top-0 z-50 border-b border-white/20">
  <div className="container mx-auto px-4 py-4">
    <nav className="flex items-center justify-between">
      <Image src="/logo.svg" alt="Logo" width={120} height={40} />
      <div className="flex gap-4">
        <Button variant="ghost" className="glass">المنتجات</Button>
        <Button variant="outline" className="glass">تسجيل الدخول</Button>
      </div>
    </nav>
  </div>
</header>
```

### Card مع تأثير زجاج

```tsx
<Card className="glass-card glass-card-hover">
  <CardHeader>
    <CardTitle>عنوان البطاقة</CardTitle>
    <CardDescription>وصف البطاقة</CardDescription>
  </CardHeader>
  <CardContent>
    <p>محتوى البطاقة</p>
  </CardContent>
</Card>
```

### Button مع ألوان النظام

```tsx
<Button className="bg-primary-600 hover:bg-primary-700 text-white">
  زر أساسي
</Button>

<Button className="bg-secondary-600 hover:bg-secondary-700 text-white">
  زر ثانوي
</Button>

<Button className="bg-success-500 hover:bg-success-600 text-white">
  نجاح
</Button>

<Button className="bg-error-500 hover:bg-error-600 text-white">
  خطأ
</Button>
```

### Background Gradient

```tsx
<div className="bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900">
  {/* Content */}
</div>
```

## Best Practices

1. **استخدم تأثيرات الزجاج بشكل متسق**: استخدم `glass` للـ headers و `glass-card` للبطاقات
2. **الألوان**: استخدم الألوان من نظام التصميم بدلاً من الألوان المخصصة
3. **التدرجات**: استخدم التدرجات المحددة في النظام
4. **الظلال**: استخدم الظلال المحددة للحصول على عمق متسق
5. **المسافات**: استخدم المسافات المحددة للحصول على تنسيق متسق

## Dark Mode

النظام يدعم الوضع الداكن تلقائياً:

```tsx
// الألوان تتغير تلقائياً في الوضع الداكن
<div className="bg-primary-600 dark:bg-primary-700">
  {/* Content */}
</div>

// تأثيرات الزجاج الداكنة
<div className="glass-card-dark">
  {/* Content */}
</div>
```

