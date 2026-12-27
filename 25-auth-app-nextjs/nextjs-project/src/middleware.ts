import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  const isPublicPath = path === '/login' || path === '/signup' || path === '/verifyemail' || path.startsWith('/verifyemail/')
  const isPublicApiPath = path === '/api/users/login' || path === '/api/users/signup'
  const isAsset = path.startsWith('/_next') || path === '/favicon.ico'
  const isAuthPage = path === '/login' || path === '/signup'

  if (isAsset || isPublicApiPath) {
    return NextResponse.next()
  }

  const token = request.cookies.get('token')?.value || ''

  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/profile', request.nextUrl))
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/login', request.nextUrl))
  }

  return NextResponse.next()
}
