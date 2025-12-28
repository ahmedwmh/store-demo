import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'

/**
 * Get current user information
 * GET /api/auth/me
 * Returns user data if authenticated, null otherwise
 */

// Force dynamic rendering because we use authentication (cookies)
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ user: null })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error in /api/auth/me:', error)
    return NextResponse.json({ user: null })
  }
}

