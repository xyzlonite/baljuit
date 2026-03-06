import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const session = await auth()

  // 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  if (!session) {
    redirect('/login')
  }

  return (
    <main className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">대시보드</h1>
        <p className="mt-2 text-slate-600">
          안녕하세요, {session.user?.name || session.user?.email}님
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/integrations"
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <h2 className="text-lg font-semibold text-slate-900">채널 연동</h2>
          <p className="mt-2 text-sm text-slate-600">
            쇼핑몰 채널 연동을 관리합니다
          </p>
        </Link>
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-500">주문 관리</h2>
          <p className="mt-2 text-sm text-slate-400">준비 중</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-500">발주 관리</h2>
          <p className="mt-2 text-sm text-slate-400">준비 중</p>
        </div>
      </div>
    </main>
  )
}
