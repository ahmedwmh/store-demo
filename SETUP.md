# 🚀 دليل الإعداد الكامل

## الخطوات الأساسية

### 1. تثبيت الحزم
```bash
npm install
```

### 2. إعداد قاعدة البيانات

#### خيار 1: استخدام Supabase (موصى به)
1. أنشئ مشروع جديد على [Supabase](https://supabase.com)
2. احصل على `DATABASE_URL` من إعدادات المشروع
3. احصل على `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
4. احصل على `SUPABASE_SERVICE_ROLE_KEY` من إعدادات API

#### خيار 2: استخدام PostgreSQL محلي
1. قم بتثبيت PostgreSQL على جهازك
2. أنشئ قاعدة بيانات جديدة
3. استخدم رابط الاتصال في `DATABASE_URL`

### 3. إعداد متغيرات البيئة

أنشئ ملف `.env` في جذر المشروع:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/themind_store?schema=public"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# UltraMsg WhatsApp API
ULTRA_MSG_API_URL="https://api.ultramsg.com"
ULTRA_MSG_TOKEN="your-token"
ULTRA_MSG_INSTANCE_ID="your-instance-id"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 4. إعداد قاعدة البيانات

```bash
# إنشاء الجداول في قاعدة البيانات
npx prisma db push

# أو استخدام Migrations (موصى به للإنتاج)
npx prisma migrate dev --name init
```

### 5. إعداد Supabase Storage

1. في لوحة تحكم Supabase، اذهب إلى Storage
2. أنشئ bucket جديد باسم `product-files`
3. قم بتفعيل Public Access إذا كنت تريد الوصول العام
4. أو استخدم Signed URLs للوصول الآمن

### 6. إعداد UltraMsg API

1. سجل حساب على [UltraMsg](https://ultramsg.com)
2. احصل على `INSTANCE_ID` و `TOKEN`
3. أضفهم في ملف `.env`

**ملاحظة:** يمكنك تخطي إعداد UltraMsg مؤقتاً، لكن نظام OTP لن يعمل.

### 7. إنشاء مستخدم إداري

بعد تشغيل المشروع، يمكنك إنشاء مستخدم إداري مباشرة من قاعدة البيانات:

```sql
-- في Supabase SQL Editor أو أي أداة قاعدة بيانات
UPDATE users SET role = 'ADMIN' WHERE phone = 'your-phone-number';
```

### 8. تشغيل المشروع

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000)

## 🔧 إعدادات إضافية

### إعداد الصور

تأكد من إضافة نطاقات الصور في `next.config.js`:

```js
images: {
  domains: ['your-supabase-project.supabase.co'],
}
```

### إعداد CORS

إذا كنت تستخدم API من نطاق مختلف، أضف إعدادات CORS في `next.config.js`.

## 📱 تطبيق الموبايل

تطبيق React Native قيد التطوير. سيتم إضافته في تحديثات لاحقة.

## 🐛 حل المشاكل الشائعة

### خطأ في الاتصال بقاعدة البيانات
- تأكد من صحة `DATABASE_URL`
- تأكد من أن قاعدة البيانات تعمل
- تحقق من إعدادات Firewall

### خطأ في رفع الملفات
- تأكد من إعداد Supabase Storage
- تحقق من صلاحيات Bucket
- تأكد من `SUPABASE_SERVICE_ROLE_KEY`

### OTP لا يعمل
- تأكد من إعداد UltraMsg API
- تحقق من `ULTRA_MSG_TOKEN` و `ULTRA_MSG_INSTANCE_ID`
- يمكنك اختبار API مباشرة من UltraMsg Dashboard

## 📚 الموارد

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [UltraMsg API Documentation](https://ultramsg.com/docs)


