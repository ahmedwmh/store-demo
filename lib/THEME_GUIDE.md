# 🎨 Theme System Guide - Modern Dark Theme

## نظرة عامة

نظام ثيم موحد ومنظم مبني على تصميم dark theme حديث مع تأثيرات زجاجية محسّنة. جميع الألوان والتأثيرات مركزية في ملفات محددة.

## الملفات الرئيسية

### 1. `lib/design-tokens.ts`
يحتوي على جميع الألوان الأساسية والثوابت:
- `colors`: جميع الألوان (primary, secondary, neutral, success, error, warning, text)
- `glassEffects`: تأثيرات الزجاج المختلفة
- `typography`: إعدادات الخطوط
- `spacing`: المسافات
- `shadows`: الظلال (بما في ذلك glow effects)

### 2. `lib/theme.ts`
يحتوي على إعدادات الثيم الموحدة:
- `theme.light`: ألوان الوضع الفاتح
- `theme.dark`: ألوان الوضع الداكن (محسّنة)
- `theme.aurora`: ألوان خلفية Aurora
- `theme.glassPresets`: إعدادات تأثيرات الزجاج
- `theme.gradients`: تدرجات لونية جاهزة

### 3. `app/globals.css`
يحتوي على CSS classes للتأثيرات الزجاجية:
- `.glass`: للتأثير الزجاجي الأساسي (navigation)
- `.glass-card`: للبطاقات الزجاجية
- `.glass-container`: للحاويات الزجاجية
- `.glass-card-dark`: للبطاقات الزجاجية الداكنة
- `.glass-hover`: لتأثيرات hover
- `.glow-subtle`: لتأثير glow خفيف

## الألوان الجديدة

### Primary (أزرق #0373FF)
```tsx
className="bg-primary-500 text-white"
className="text-primary-500 dark:text-primary-400"
```

### Secondary (Cyan #00c6fb)
```tsx
className="bg-secondary-500 text-white"
className="text-secondary-500 dark:text-secondary-400"
```

### Success (أخضر #9DF904)
```tsx
className="bg-success-500 text-white"
className="text-success-500 dark:text-success-400"
```

### Neutral (Dark Theme)
```tsx
className="bg-neutral-900"  // #181c2f - Main dark background
className="bg-neutral-800"  // #232946 - Secondary dark background
className="text-neutral-100" // #e0e6f6 - Light text
```

## تأثيرات الزجاج المحسّنة

### `.glass` (Navigation)
```tsx
<header className="glass">
  {/* Navigation content */}
</header>
```
- شفافية: 12% (light), 60% (dark)
- Blur: 20px مع saturate(180%)
- Border: rgba(255, 255, 255, 0.25) (light), rgba(255, 255, 255, 0.2) (dark)

### `.glass-container` (Containers)
```tsx
<div className="glass-container dark:glass-container">
  {/* Container content */}
</div>
```
- شفافية: 10% (light), 60% (dark)
- Blur: 20px مع saturate(180%)
- Border: rgba(255, 255, 255, 0.2)

### `.glass-card` (Cards)
```tsx
<Card className="glass-card dark:glass-card">
  {/* Card content */}
</Card>
```
- شفافية: 80% (light), 80% (dark - rgba(35, 41, 70, 0.8))
- Blur: 24px مع saturate(180%)
- Border: rgba(255, 255, 255, 0.4) (light), rgba(255, 255, 255, 0.2) (dark)

### `.glow-subtle` (Subtle Glow Effect)
```tsx
<div className="glass-container glow-subtle">
  {/* Content with subtle glow */}
</div>
```
- تأثير glow خفيف في الخلفية
- يستخدم تدرج primary/secondary

## Aurora Background

### الألوان المتاحة
```tsx
import { getAuroraColors } from '@/lib/theme'

// Primary gradient (Blue to Cyan)
<Aurora colorStops={getAuroraColors('primary')} />

// Secondary gradient (Cyan to Blue)
<Aurora colorStops={getAuroraColors('secondary')} />

// Success gradient (Green)
<Aurora colorStops={getAuroraColors('success')} />
```

### الإعدادات
- `amplitude`: قوة التأثير (افتراضي: 1.0-1.2)
- `blend`: نعومة الانتقال (افتراضي: 0.5-0.6)

## التدرجات (Gradients)

### Primary Gradient
```tsx
className="bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500"
```

### Secondary Gradient
```tsx
className="bg-gradient-to-r from-secondary-500 via-primary-500 to-secondary-500"
```

### Glow Gradient (للخلفيات)
```tsx
className="bg-gradient-to-r from-primary-500/5 via-secondary-500/5 to-primary-500/5"
```

## أفضل الممارسات

1. **استخدم الثيم الموحد**: دائماً استخدم الألوان من `design-tokens.ts`
2. **تأثيرات الزجاج**: استخدم classes من `globals.css` بدلاً من styles مخصصة
3. **Aurora**: استخدم `getAuroraColors()` للحصول على الألوان
4. **Dark Mode**: جميع الألوان والتأثيرات تدعم dark mode تلقائياً
5. **التنظيم**: لا تكرر الكود، استخدم الثوابت من الملفات المركزية
6. **Glow Effects**: استخدم `.glow-subtle` للحاويات المهمة
7. **التدرجات**: استخدم تدرجات من `theme.gradients` للاتساق

## الألوان المحددة

### Dark Theme Backgrounds
- `#181c2f` - Main dark background (neutral-900)
- `#232946` - Secondary dark background (neutral-800)
- `rgba(35, 41, 70, 0.8)` - Glass card background

### Text Colors
- `#e0e6f6` - Main light text
- `rgba(224, 230, 246, 0.7)` - Muted text
- `rgba(224, 230, 246, 0.5)` - Subtle text

### Accent Colors
- `#0373FF` - Primary blue
- `#00c6fb` - Secondary cyan
- `#9DF904` - Success green

## الصيانة

عند إضافة لون جديد أو تأثير:
1. أضفه إلى `lib/design-tokens.ts`
2. أضف CSS class إلى `app/globals.css` إذا لزم الأمر
3. حدث `lib/theme.ts` إذا كان متعلقاً بالثيم
4. حدث هذا الملف (THEME_GUIDE.md)
