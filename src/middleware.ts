export { auth as middleware } from '@/lib/auth'

export const config = {
  // 정적 파일, API, 로그인 페이지는 인증 보호에서 제외
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login).*)'],
}
