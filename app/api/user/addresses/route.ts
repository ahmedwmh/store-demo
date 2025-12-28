import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    let user
    try {
      user = await requireAuth()
    } catch (authError) {
      return NextResponse.json(
        { 
          error: 'يجب تسجيل الدخول أولاً',
          message: 'يجب تسجيل الدخول لعرض العناوين',
          requiresAuth: true
        },
        { status: 401 }
      )
    }
    
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json({ addresses })
  } catch (error: any) {
    console.error('Error fetching addresses:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch addresses' },
      { status: 500 }
    )
  }
}

