# Payment System Documentation

## Overview

نظام دفع آمن ومنظم قابل لإعادة الاستخدام يدعم عدة payment gateways.

## Architecture

### 1. Gateway Interface (`gateway.interface.ts`)
- يعرّف العقد (contract) لجميع payment gateways
- يسمح بالتبديل بسهولة بين providers مختلفة

### 2. Wayl Service (`wayl.service.ts`)
- تطبيق خاص بـ Wayl payment gateway
- يتضمن signature verification للـ webhooks
- يدعم JWT و HMAC verification

### 3. Payment Service (`payment.service.ts`)
- Service رئيسي لإدارة المدفوعات
- يربط بين orders و payment gateways
- يتعامل مع webhooks ويحدث حالة الطلبات

## Environment Variables

أضف هذه المتغيرات إلى `.env`:

```env
# Wayl Payment Gateway
WAYL_API=your_wayl_api_key
WAYL_WEBHOOK_SECRET=your_webhook_secret
WAYL_API_URL=https://api.thewayl.com  # Optional, defaults to production

# App URL for webhooks and redirects
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Usage

### إنشاء دفع لطلب

```typescript
import { getPaymentService } from '@/lib/payment/payment.service'

const paymentService = getPaymentService()
const result = await paymentService.createPayment(orderId)

if (result.success) {
  // Redirect user to result.paymentUrl
}
```

### معالجة Webhook

Webhook handler موجود في `/api/payment/webhook/wayl`

يتم التحقق من الـ signature تلقائياً ويتم تحديث حالة الطلب.

## Security Features

1. **Signature Verification**: جميع webhooks يتم التحقق منها
2. **JWT/HMAC Support**: يدعم طرق verification متعددة
3. **Order Validation**: التحقق من أن الطلب موجود وينتمي للمستخدم
4. **Payment Status Mapping**: تحويل حالة Wayl إلى PaymentStatus enum

## Adding New Payment Providers

1. أنشئ service جديد يطبق `IPaymentGateway`
2. أضف provider إلى `PaymentProvider` type
3. أضف configuration في `PaymentService` constructor
4. أنشئ webhook handler في `/api/payment/webhook/[provider]`

## API Routes

- `POST /api/payment/create` - إنشاء payment link
- `POST /api/payment/webhook/wayl` - استقبال webhooks من Wayl

## Database Schema

تم تحديث `PaymentMethod` enum لدعم `WAYL`.

Payment records يتم إنشاؤها تلقائياً عند إنشاء payment link.

