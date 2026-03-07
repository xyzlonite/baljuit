import { redirect } from 'next/navigation'
import { ShoppingCart, Package, Clock, FileText } from 'lucide-react'
import { auth } from '@/lib/auth'
import { getDashboardStats } from '@/lib/db/queries/dashboard'
import { getOnboardingStatus } from '@/lib/db/queries/onboarding'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { PendingOrderAlert } from '@/components/dashboard/PendingOrderAlert'
import { ChannelChart } from '@/components/dashboard/ChannelChart'
import { RecentOrdersTable } from '@/components/dashboard/RecentOrdersTable'
import { OnboardingChecklist } from '@/components/dashboard/OnboardingChecklist'

// 대시보드 홈 페이지 - 서버 컴포넌트
export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const [stats, onboarding] = await Promise.all([
    getDashboardStats(session.user.id),
    getOnboardingStatus(session.user.id),
  ])

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="space-y-6 p-6">
      {/* 페이지 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">대시보드</h1>
          <p className="text-sm text-slate-500 mt-1">발주잇 현황을 한눈에 확인하세요</p>
        </div>
        <div className="text-sm text-slate-400 hidden sm:block">오늘: {today}</div>
      </div>

      {/* 온보딩 체크리스트 (미완료 시만 표시) */}
      <OnboardingChecklist status={onboarding} />

      {/* 미처리 주문 경고 */}
      {stats.pendingOldOrders > 0 && (
        <PendingOrderAlert count={stats.pendingOldOrders} />
      )}

      {/* KPI 통계 카드 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="오늘 주문"
          value={stats.todayOrders}
          subtitle="금일 신규 주문"
          icon={ShoppingCart}
        />
        <StatsCard
          title="주간 주문"
          value={stats.weekOrders}
          subtitle="최근 7일"
          icon={Package}
        />
        <StatsCard
          title="월간 주문"
          value={stats.monthOrders}
          subtitle="이번 달"
          icon={FileText}
        />
        <StatsCard
          title="미처리 주문"
          value={stats.pendingOrders}
          subtitle={`3일 이상: ${stats.pendingOldOrders}건`}
          icon={Clock}
          variant={stats.pendingOldOrders > 0 ? 'warning' : 'default'}
        />
      </div>

      {/* 채널 분포 + 최근 주문 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ChannelChart data={stats.channelStats} />
        </div>
        <div className="lg:col-span-2">
          <RecentOrdersTable orders={stats.recentOrders} />
        </div>
      </div>
    </div>
  )
}
