import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { Sidebar } from '@/components/layout/Sidebar'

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
      <Sidebar userEmail={session.user?.email} />
      {/* 데스크톱에서는 사이드바(w-64) 만큼 왼쪽 여백, 모바일에서는 상단 패딩 */}
      <main className="lg:ml-64 min-h-screen">
        <div className="pt-14 lg:pt-0">
          {children}
        </div>
      </main>
    </div>
  )
}
