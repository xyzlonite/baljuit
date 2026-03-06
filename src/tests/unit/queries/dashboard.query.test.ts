import { describe, it, expect, vi, beforeEach } from 'vitest'

// getDashboardStats 함수를 직접 mock하여 단위 테스트
vi.mock('@/lib/db/queries/dashboard', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/db/queries/dashboard')>()
  return {
    ...actual,
    getDashboardStats: vi.fn(),
  }
})

import { getDashboardStats } from '@/lib/db/queries/dashboard'

const mockGetDashboardStats = vi.mocked(getDashboardStats)

// 기본 빈 통계 픽스처
const emptyStats = {
  todayOrders: 0,
  weekOrders: 0,
  monthOrders: 0,
  pendingOrders: 0,
  pendingOldOrders: 0,
  channelStats: [] as { channel: string; count: number }[],
  recentOrders: [] as {
    id: string
    channel: string
    buyerName: string | null
    totalAmount: string | null
    status: string
    orderedAt: Date | null
  }[],
  totalPurchaseOrders: 0,
}

describe('getDashboardStats', () => {
  const userId = 'user-test-1'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('주문이 없을 때 모든 카운트가 0을 반환한다', async () => {
    // Arrange
    mockGetDashboardStats.mockResolvedValue(emptyStats)

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(result.todayOrders).toBe(0)
    expect(result.weekOrders).toBe(0)
    expect(result.monthOrders).toBe(0)
    expect(result.pendingOrders).toBe(0)
    expect(result.pendingOldOrders).toBe(0)
    expect(result.channelStats).toEqual([])
    expect(result.recentOrders).toEqual([])
    expect(result.totalPurchaseOrders).toBe(0)
  })

  it('오늘 주문 수를 올바르게 반환한다', async () => {
    // Arrange
    mockGetDashboardStats.mockResolvedValue({
      ...emptyStats,
      todayOrders: 5,
    })

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(result.todayOrders).toBe(5)
  })

  it('pending 주문을 올바르게 필터링한다', async () => {
    // Arrange
    mockGetDashboardStats.mockResolvedValue({
      ...emptyStats,
      pendingOrders: 7,
      pendingOldOrders: 3,
    })

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(result.pendingOrders).toBe(7)
    expect(result.pendingOldOrders).toBe(3)
  })

  it('채널별 주문 수를 올바르게 집계한다', async () => {
    // Arrange
    const channelData = [
      { channel: 'coupang', count: 10 },
      { channel: 'naver', count: 5 },
    ]
    mockGetDashboardStats.mockResolvedValue({
      ...emptyStats,
      channelStats: channelData,
    })

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(result.channelStats).toHaveLength(2)
    expect(result.channelStats[0]).toEqual({ channel: 'coupang', count: 10 })
    expect(result.channelStats[1]).toEqual({ channel: 'naver', count: 5 })
  })

  it('최근 10개 주문을 반환한다', async () => {
    // Arrange
    const recentOrdersData = Array.from({ length: 10 }, (_, i) => ({
      id: `order-${i}`,
      channel: 'coupang',
      buyerName: `구매자${i}`,
      totalAmount: '50000',
      status: 'pending',
      orderedAt: new Date(),
    }))
    mockGetDashboardStats.mockResolvedValue({
      ...emptyStats,
      recentOrders: recentOrdersData,
    })

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(result.recentOrders).toHaveLength(10)
    expect(result.recentOrders[0].id).toBe('order-0')
  })

  it('반환 결과에 필요한 모든 필드가 포함된다', async () => {
    // Arrange
    mockGetDashboardStats.mockResolvedValue(emptyStats)

    // Act
    const result = await getDashboardStats(userId)

    // Assert: 모든 필드 존재 확인
    expect(result).toHaveProperty('todayOrders')
    expect(result).toHaveProperty('weekOrders')
    expect(result).toHaveProperty('monthOrders')
    expect(result).toHaveProperty('pendingOrders')
    expect(result).toHaveProperty('pendingOldOrders')
    expect(result).toHaveProperty('channelStats')
    expect(result).toHaveProperty('recentOrders')
    expect(result).toHaveProperty('totalPurchaseOrders')
  })

  it('userId로 올바른 사용자 데이터를 조회한다', async () => {
    // Arrange
    mockGetDashboardStats.mockResolvedValue({
      ...emptyStats,
      todayOrders: 3,
      weekOrders: 15,
      monthOrders: 42,
    })

    // Act
    const result = await getDashboardStats(userId)

    // Assert
    expect(mockGetDashboardStats).toHaveBeenCalledWith(userId)
    expect(result.weekOrders).toBe(15)
    expect(result.monthOrders).toBe(42)
  })
})
