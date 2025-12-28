import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { generateDownloadKey } from '@/lib/utils'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

// This endpoint creates download records for digital products when order is completed
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                files: true,
              },
            },
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'الطلب غير موجود' },
        { status: 404 }
      )
    }

    // Create download records for digital products
    const downloads = []
    for (const item of order.items) {
      if (item.product.type === 'DIGITAL' && item.product.files.length > 0) {
        for (const file of item.product.files) {
          if (file.isProtected) {
            const downloadKey = generateDownloadKey()
            const expiresAt = new Date()
            expiresAt.setDate(expiresAt.getDate() + 30) // 30 days expiry

            const download = await prisma.download.create({
              data: {
                userId: order.userId,
                fileId: file.id,
                orderId: order.id,
                downloadKey,
                expiresAt,
              },
            })

            downloads.push(download)
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      downloads: downloads.length,
    })
  } catch (error) {
    console.error('Error creating downloads:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إنشاء روابط التحميل' },
      { status: 500 }
    )
  }
}


