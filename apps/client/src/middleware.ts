import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const AUTH_ROUTES = ['/login', '/register'];
const PROTECTED_PREFIXES = ['/chat', '/activity', '/new-task', '/profile'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get('a2a_session');
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r));
  const isProtectedRoute = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));

  // 로그인 상태에서 auth 페이지 접근 시 홈으로
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 비로그인 상태에서 보호된 페이지 접근 시 로그인으로
  if (isProtectedRoute && !session) {
    const loginUrl = new URL(`/login?redirect=${encodeURIComponent(pathname)}`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api|auth).*)'],
};
