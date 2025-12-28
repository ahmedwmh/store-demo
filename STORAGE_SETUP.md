# 📦 Supabase Storage Setup Guide

## نظرة عامة

يستخدم المشروع Supabase Storage لتخزين الصور والملفات. يتم رفع الصور تلقائياً إلى Supabase Storage أثناء عملية seeding.

## متغيرات البيئة المطلوبة

أضف هذه المتغيرات إلى ملف `.env`:

```env
# Supabase Storage Configuration
BUCKET_NAME=product-images
SECRET_KEY_STORAGE=your_storage_secret_key  # Optional - uses SUPABASE_SERVICE_ROLE_KEY by default
```

### ملاحظات:
- `BUCKET_NAME`: اسم الـ bucket في Supabase Storage (افتراضي: `product-images`)
- `SECRET_KEY_STORAGE`: مفتاح سري إضافي (اختياري - يستخدم `SUPABASE_SERVICE_ROLE_KEY` افتراضياً)

## إعداد Supabase Storage

### 1. إنشاء Bucket في Supabase Dashboard

1. اذهب إلى [Supabase Dashboard](https://app.supabase.com)
2. اختر مشروعك
3. اذهب إلى **Storage** في القائمة الجانبية
4. انقر على **New bucket**
5. أدخل اسم الـ bucket: `product-images`
6. اختر **Public bucket** (للسماح بالوصول العام للصور)
7. انقر على **Create bucket**

### 2. إعداد Bucket Policies (اختياري)

للسماح بالوصول العام للقراءة:

```sql
-- Allow public read access
CREATE POLICY "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');
```

### 3. إعداد متغيرات البيئة

تأكد من وجود هذه المتغيرات في `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
BUCKET_NAME=product-images
```

## استخدام Storage في Seed Script

عند تشغيل `npm run db:seed`، سيتم:

1. ✅ التحقق من وجود الـ bucket (أو إنشاؤه تلقائياً)
2. 📥 تحميل الصور من Unsplash (صور عالية الجودة)
3. 📤 رفع الصور إلى Supabase Storage
4. 💾 حفظ URLs في قاعدة البيانات

### مثال:

```typescript
// في prisma/seed.ts
const imageUrl = await uploadImageFromUrl(
  'https://images.unsplash.com/photo-xxx?w=1200&q=90',
  'products',
  'product-1.jpg'
)
// Returns: https://your-project.supabase.co/storage/v1/object/public/product-images/products/product-1.jpg
```

## الملفات

### `lib/storage.ts`

يحتوي على دوال مساعدة لـ Supabase Storage:

- `uploadImageFromUrl()`: رفع صورة من URL خارجي
- `uploadImagesFromUrls()`: رفع عدة صور دفعة واحدة
- `ensureBucketExists()`: التحقق من وجود الـ bucket وإنشاؤه إذا لزم الأمر

## الصور المستخدمة في Seed

يستخدم Seed script صور عالية الجودة من Unsplash:

- **Template Images**: صور تصميم UI/UX
- **E-book Cover**: غلاف كتاب إلكتروني
- **MacBook**: صور لابتوب
- **Book**: صور كتب ورقية
- **iPhone**: صور هاتف

جميع الصور بجودة 1200px عرض و quality 90.

## استكشاف الأخطاء

### خطأ: "Bucket does not exist"

**الحل**: تأكد من إنشاء الـ bucket في Supabase Dashboard أو استخدم `ensureBucketExists()`.

### خطأ: "Failed to upload image"

**الحل**: 
1. تحقق من `SUPABASE_SERVICE_ROLE_KEY`
2. تأكد من أن الـ bucket موجود وpublic
3. تحقق من صلاحيات الـ bucket policies

### خطأ: "Missing Supabase environment variables"

**الحل**: تأكد من وجود جميع متغيرات البيئة المطلوبة في `.env`.

## أفضل الممارسات

1. ✅ استخدم صور عالية الجودة (1200px+)
2. ✅ استخدم تنسيقات WebP أو JPEG للصور
3. ✅ اضبط `cacheControl` على `3600` (ساعة واحدة)
4. ✅ استخدم أسماء ملفات وصفية
5. ✅ نظم الملفات في مجلدات (مثل `products/`, `categories/`)

## ملاحظات

- الصور يتم رفعها تلقائياً عند تشغيل seed
- إذا فشل الرفع، سيتم استخدام URLs مباشرة من Unsplash كـ fallback
- جميع الصور مخزنة في Supabase Storage ويمكن الوصول إليها عبر URLs عامة

