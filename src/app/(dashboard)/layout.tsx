import { redirect } from 'next/navigation'
import { auth, signOut } from '@/lib/auth'
import { Button } from '@/components/ui/button'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  // 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  if (!session) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="container mx-auto flex h-14 items-center px-4">
          <a href="/" className="text-lg font-bold text-slate-900">
            발주잇
          </a>
          <div className="ml-8 flex gap-4 text-sm">
            <a
              href="/suppliers"
              className="text-slate-600 hover:text-slate-900"
            >
              공급업체
            </a>
            <a
              href="/products"
              className="text-slate-600 hover:text-slate-900"
            >
              상품
            </a>
            <a
              href="/orders"
              className="text-slate-600 hover:text-slate-900"
            >
              주문
            </a>
            <a
              href="/integrations"
              className="text-slate-600 hover:text-slate-900"
            >
              채널 연동
            </a>
            <a
              href="/purchase-orders"
              className="text-slate-600 hover:text-slate-900"
            >
              발주서
            </a>
            <a
              href="/settlements"
              className="text-slate-600 hover:text-slate-900"
            >
              정산
            </a>
            <a
              href="/cs-memos"
              className="text-slate-600 hover:text-slate-900"
            >
              CS
            </a>
            <a
              href="/settings/notifications"
              className="text-slate-600 hover:text-slate-900"
            >
              설정
            </a>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span className="text-sm text-slate-600">
              {session.user?.email}
            </span>
            <form
              action={async () => {
                'use server'
                await signOut({ redirectTo: '/login' })
              }}
            >
              <Button variant="outline" size="sm" type="submit">
                로그아웃
              </Button>
            </form>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  )
}
