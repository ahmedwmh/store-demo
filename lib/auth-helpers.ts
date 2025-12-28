/**
 * Client-side authentication helpers
 */

/**
 * Check if user is authenticated
 */
export async function checkAuth(): Promise<{ authenticated: boolean; user?: any }> {
  try {
    const response = await fetch('/api/auth/me')
    if (response.ok) {
      const data = await response.json()
      return { authenticated: true, user: data.user }
    }
    return { authenticated: false }
  } catch {
    return { authenticated: false }
  }
}

/**
 * Get redirect URL from current page
 */
export function getRedirectUrl(): string {
  if (typeof window === 'undefined') return '/'
  return window.location.pathname + window.location.search
}

/**
 * Redirect to login with return URL
 */
export function redirectToLogin(returnUrl?: string): void {
  if (typeof window === 'undefined') return
  
  const url = returnUrl || getRedirectUrl()
  const loginUrl = `/auth/login?redirect=${encodeURIComponent(url)}`
  window.location.href = loginUrl
}

