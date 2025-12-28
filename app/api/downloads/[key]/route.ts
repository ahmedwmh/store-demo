import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'غير مصرح' },
        { status: 401 }
      )
    }

    // Find download record
    const download = await prisma.download.findUnique({
      where: { downloadKey: params.key },
      include: {
        file: {
          include: {
            product: true,
          },
        },
      },
    })

    if (!download) {
      return NextResponse.json(
        { error: 'رابط التحميل غير موجود' },
        { status: 404 }
      )
    }

    // Check if download belongs to user
    if (download.userId !== user.id) {
      return NextResponse.json(
        { error: 'غير مصرح بالوصول إلى هذا الملف' },
        { status: 403 }
      )
    }

    // Check if download has expired
    if (download.expiresAt && download.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'انتهت صلاحية رابط التحميل' },
        { status: 410 }
      )
    }

    // Update download stats
    await prisma.download.update({
      where: { id: download.id },
      data: {
        downloadCount: {
          increment: 1,
        },
        lastDownloadAt: new Date(),
      },
    })

    // Return file URL (in production, you might want to generate a signed URL)
    return NextResponse.json({
      url: download.file.url,
      name: download.file.name,
    })
  } catch (error) {
    console.error('Error fetching download:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الملف' },
      { status: 500 }
    )
  }
}


