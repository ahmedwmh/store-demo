# Database Optimization Guide

## تحسينات قاعدة البيانات

تم تطبيق تحسينات شاملة على قاعدة البيانات والـ queries لتحسين الأداء والسرعة.

### 1. Database Indexes

تم إضافة indexes للجداول التالية لتحسين سرعة البحث والـ queries:

#### User Table
- `role` - للبحث السريع حسب الدور
- `phoneVerified` - للتحقق من المستخدمين

#### Address Table
- `userId` - للبحث السريع عن عناوين المستخدم
- `userId, isDefault` - للبحث عن العنوان الافتراضي

#### Category Table
- `parentId` - للبحث في الفئات الفرعية
- `isActive, parentId` - للبحث في الفئات النشطة
- `order` - للترتيب

#### Product Table
- `categoryId` - للبحث حسب الفئة
- `isActive` - للبحث في المنتجات النشطة
- `isActive, isFeatured` - للمنتجات المميزة
- `isActive, categoryId` - للبحث في فئة معينة
- `type, isActive` - للبحث حسب نوع المنتج
- `createdAt` - للترتيب حسب التاريخ
- `name` - للبحث في الاسم
- `nameAr` - للبحث في الاسم العربي

#### ProductImage Table
- `productId, order` - للترتيب السريع للصور

#### ProductVariant Table
- `productId` - للبحث في الخيارات
- `productId, isActive` - للخيارات النشطة

#### CartItem Table
- `userId` - للبحث في سلة المستخدم
- `userId, createdAt` - للترتيب حسب التاريخ

#### Order Table
- `userId` - للبحث في طلبات المستخدم
- `userId, status` - للبحث حسب الحالة
- `userId, createdAt` - للترتيب حسب التاريخ
- `status` - للبحث حسب الحالة
- `orderNumber` - للبحث السريع برقم الطلب
- `createdAt` - للترتيب

#### OrderItem Table
- `orderId` - للبحث في عناصر الطلب
- `productId` - للبحث في المنتجات المباعة

#### Payment Table
- `orderId` - للبحث في المدفوعات
- `orderId, status` - للبحث حسب الحالة
- `status` - للبحث حسب الحالة
- `transactionId` - للبحث السريع
- `createdAt` - للترتيب

#### Download Table
- `userId` - للبحث في التحميلات
- `userId, orderId` - للبحث في طلب معين
- `fileId` - للبحث في الملف
- `downloadKey` - للبحث السريع
- `expiresAt` - للبحث في التحميلات المنتهية

### 2. Query Optimizations

#### إزالة N+1 Queries

**قبل التحسين:**
```typescript
// N queries - واحدة لكل منتج
for (const item of items) {
  const product = await prisma.product.findUnique({
    where: { id: item.productId }
  })
}
```

**بعد التحسين:**
```typescript
// Single query - جلب كل المنتجات دفعة واحدة
const productIds = [...new Set(items.map(item => item.productId))]
const products = await prisma.product.findMany({
  where: { id: { in: productIds } }
})
const productMap = new Map(products.map(p => [p.id, p]))
```

#### استخدام select بدلاً من include

**قبل التحسين:**
```typescript
const order = await prisma.order.findUnique({
  include: {
    items: {
      include: {
        product: {
          include: { images: true }
        }
      }
    }
  }
})
```

**بعد التحسين:**
```typescript
const order = await prisma.order.findUnique({
  select: {
    id: true,
    items: {
      select: {
        name: true,
        product: {
          select: {
            id: true,
            images: {
              select: { url: true }
            }
          }
        }
      }
    }
  }
})
```

#### Batch Updates

**قبل التحسين:**
```typescript
// N queries - واحدة لكل تحديث
for (const item of items) {
  await prisma.product.update({
    where: { id: item.productId },
    data: { stock: { decrement: item.quantity } }
  })
}
```

**بعد التحسين:**
```typescript
// Single Promise.all - كل التحديثات دفعة واحدة
const updates = items.map(item =>
  prisma.product.update({
    where: { id: item.productId },
    data: { stock: { decrement: item.quantity } }
  })
)
await Promise.all(updates)
```

### 3. Pagination

تم إضافة pagination للـ queries الكبيرة:

```typescript
const page = parseInt(searchParams.get('page') || '1')
const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)
const skip = (page - 1) * limit

const [orders, total] = await Promise.all([
  prisma.order.findMany({
    skip,
    take: limit,
    // ...
  }),
  prisma.order.count({ where })
])
```

### 4. Connection Pooling

تم تحسين Prisma Client لاستخدام connection pooling بشكل أفضل:

```typescript
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
})
```

### 5. Performance Tips

1. **استخدم select بدلاً من include** عندما تحتاج حقول محددة فقط
2. **استخدم batch queries** بدلاً من loops
3. **أضف pagination** للـ queries الكبيرة
4. **استخدم indexes** للحقول المستخدمة في البحث والترتيب
5. **استخدم Promise.all** للـ queries المتوازية

### 6. Migration

لإنشاء migration للـ indexes:

```bash
npx prisma migrate dev --name add_performance_indexes
```

أو في production:

```bash
npx prisma migrate deploy
```

### 7. Monitoring

راقب أداء الـ queries باستخدام:

```typescript
// في development
log: ['query', 'error', 'warn']

// في production
log: ['error']
```

يمكنك أيضاً استخدام Prisma Studio لمراقبة الـ queries:

```bash
npx prisma studio
```

