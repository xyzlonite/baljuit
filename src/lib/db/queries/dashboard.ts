import { db } from '@/lib/db'
import { orders, purchaseOrders } from '@/lib/db/schema'
import { and, eq, gte, lt, desc, count } from 'drizzle-orm'

// @MX:ANCHOR: 대시보드 통계 핵심 쿼리 - 여러 컴포넌트에서 사용
// @MX:REASON: StatsCard, PendingOrderAlert, ChannelChart, RecentOrdersTable 모두 이 함수에 의존

export interface DashboardStats {
  todayOrders: number
  weekOrders: number
  monthOrders: number
  pendingOrders: number
  pendingOldOrders: number // pending > 3일 이상
  channelStats: { channel: string; count: number }[]
  recentOrders: {
    id: string
    channel: string
    buyerName: string | null
    totalAmount: string | null
    status: string
    orderedAt: Date | null
  }[]
  totalPurchaseOrders: number
}

export async function getDashboardStats(
  userId: string,
  _startDate?: Date,
  _endDate?: Date,
): Promise<DashboardStats> {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)

  const [
    todayCount,
    weekCount,
    monthCount,
    pendingCount,
    pendingOldCount,
    channelStats,
    recentOrders,
    poCount,
  ] = await Promise.all([
    // 오늘 주문 수
    db
      .select({ count: count() })
      .from(orders)
      .where(and(eq(orders.userId, userId), gte(orders.createdAt, todayStart))),

    // 주간 주문 수
    db
      .select({ count: count() })
      .from(orders)
      .where(and(eq(orders.userId, userId), gte(orders.createdAt, weekStart))),

    // 월간 주문 수
    db
      .select({ count: count() })
      .from(orders)
      .where(and(eq(orders.userId, userId), gte(orders.createdAt, monthStart))),

    // 대기 중인 주문 수
    db
      .select({ count: count() })
      .from(orders)
      .where(and(eq(orders.userId, userId), eq(orders.status, 'pending'))),

    // 3일 이상 된 미처리 주문 수
    db
      .select({ count: count() })
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          eq(orders.status, 'pending'),
          lt(orders.createdAt, threeDaysAgo),
        ),
      ),

    // 채널별 주문 통계
    db
      .select({ channel: orders.channel, count: count() })
      .from(orders)
      .where(eq(orders.userId, userId))
      .groupBy(orders.channel),

    // 최근 10개 주문
    db
      .select({
        id: orders.id,
        channel: orders.channel,
        buyerName: orders.buyerName,
        totalAmount: orders.totalAmount,
        status: orders.status,
        orderedAt: orders.orderedAt,
      })
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt))
      .limit(10),

    // 발주서 총 개수
    db
      .select({ count: count() })
      .from(purchaseOrders)
      .where(eq(purchaseOrders.userId, userId)),
  ])

  return {
    todayOrders: todayCount[0]?.count ?? 0,
    weekOrders: weekCount[0]?.count ?? 0,
    monthOrders: monthCount[0]?.count ?? 0,
    pendingOrders: pendingCount[0]?.count ?? 0,
    pendingOldOrders: pendingOldCount[0]?.count ?? 0,
    channelStats: channelStats.map((s) => ({
      channel: s.channel,
      count: Number(s.count),
    })),
    recentOrders,
    totalPurchaseOrders: poCount[0]?.count ?? 0,
  }
}
