# 🛒 TheMind Store - نظام متجر إلكتروني متكامل

نظام E-Commerce متكامل وقابل للتوسع يتيح بيع المنتجات الرقمية والفيزيائية من خلال موقع ويب حديث، لوحة تحكم إدارية، وتطبيق موبايل.

## 🚀 البنية التقنية

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- **Backend**: Next.js API Routes + Prisma ORM
- **Database**: PostgreSQL (Supabase)
- **Storage**: Supabase Storage
- **Authentication**: WhatsApp OTP (UltraMsg API)
- **Mobile**: React Native (قيد التطوير)

## 📋 المتطلبات

- Node.js 18+ 
- PostgreSQL Database (أو Supabase)
- حساب UltraMsg API (لإرسال OTP عبر WhatsApp)

## 🛠️ التثبيت

1. **استنساخ المشروع**
```bash
git clone <repository-url>
cd themind-store
```

2. **تثبيت الحزم**
```bash
npm install
```

3. **إعداد متغيرات البيئة**
```bash
cp .env.example .env
```

قم بتعديل ملف `.env` وأضف:
- `DATABASE_URL`: رابط قاعدة البيانات PostgreSQL
- `NEXT_PUBLIC_SUPABASE_URL`: رابط مشروع Supabase
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`: مفتاح Supabase العام
- `SUPABASE_SERVICE_ROLE_KEY`: مفتاح Supabase للخدمة
- `ULTRA_MSG_TOKEN`: رمز UltraMsg API
- `ULTRA_MSG_INSTANCE_ID`: معرف مثيل UltraMsg

4. **إعداد قاعدة البيانات**
```bash
# إنشاء قاعدة البيانات
npx prisma db push

# أو استخدام Migrations
npx prisma migrate dev --name init
```

5. **تشغيل المشروع**
```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000) في المتصفح.

## 📁 هيكل المشروع

```
themind-store/
├── app/                    # Next.js App Router
│   ├── (auth)/            # صفحات المصادقة
│   ├── (admin)/           # لوحة التحكم الإدارية
│   ├── (user)/            # صفحات المستخدم
│   ├── api/               # API Routes
│   └── page.tsx           # الصفحة الرئيسية
├── components/            # المكونات
│   ├── ui/               # مكونات shadcn/ui
│   └── ...               # مكونات مخصصة
├── lib/                   # مكتبات مساعدة
│   ├── prisma.ts         # Prisma Client
│   ├── supabase.ts       # Supabase Client
│   ├── auth.ts           # نظام المصادقة
│   └── utils.ts          # دوال مساعدة
├── prisma/               # Prisma Schema
│   └── schema.prisma
└── public/              # الملفات الثابتة
```

## 🔐 نظام المصادقة

النظام يستخدم **WhatsApp OTP** للمصادقة بدون كلمات مرور:

1. المستخدم يدخل رقم الهاتف
2. يتم إرسال رمز OTP عبر UltraMsg API
3. المستخدم يدخل الرمز للتحقق
4. يتم إنشاء/تسجيل دخول المستخدم تلقائياً

## 🛍️ المميزات

### المنتجات
- ✅ دعم المنتجات الرقمية والفيزيائية
- ✅ إدارة المخزون
- ✅ Variants متعددة
- ✅ صور وملفات متعددة
- ✅ فئات هرمية

### الطلبات
- ✅ نظام طلبات متكامل
- ✅ تتبع حالة الطلب
- ✅ فواتير تلقائية
- ✅ سجل مشتريات

### لوحة التحكم
- ✅ إدارة المنتجات
- ✅ إدارة الطلبات
- ✅ إدارة المستخدمين
- ✅ تقارير وإحصائيات

## 📱 تطبيق الموبايل

تطبيق React Native قيد التطوير وسيتم إضافته قريباً.

## 🔒 الأمان

- حماية API Routes
- صلاحيات Roles (Admin/User)
- حماية روابط التحميل للمنتجات الرقمية
- تخزين آمن للملفات

## 📝 التطوير المستقبلي

- [ ] تطبيق React Native
- [ ] بوابات دفع متعددة
- [ ] نظام الكوبونات
- [ ] نظام الاشتراكات
- [ ] تعدد المتاجر (Multi-Vendor)
- [ ] نظام المراجعات والتقييمات

## 📄 الترخيص

هذا المشروع مخصص للاستخدام التجاري.

## 🤝 المساهمة

نرحب بمساهماتكم! يرجى فتح Issue أو Pull Request.

---

**تم التطوير بواسطة TheMind Team** 🚀


