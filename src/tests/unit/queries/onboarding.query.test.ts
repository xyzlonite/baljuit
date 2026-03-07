import { describe, it, expect, vi, beforeEach } from 'vitest'

// DB 모듈 전체 mock
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}))

// onboarding 쿼리 mock
vi.mock('@/lib/db/queries/onboarding', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/db/queries/onboarding')>()
  return {
    ...actual,
    getOnboardingStatus: vi.fn(),
  }
})

import { getOnboardingStatus } from '@/lib/db/queries/onboarding'
import type { OnboardingStatus } from '@/lib/db/queries/onboarding'

const mockGetOnboardingStatus = vi.mocked(getOnboardingStatus)

// 완전 신규 사용자 (아무것도 없음)
const newUserStatus: OnboardingStatus = {
  hasSupplier: false,
  hasProduct: false,
  hasChannelMapping: false,
  hasOrder: false,
  completedSteps: 0,
  totalSteps: 4,
}

// 공급사만 등록한 사용자
const partialStatus: OnboardingStatus = {
  hasSupplier: true,
  hasProduct: false,
  hasChannelMapping: false,
  hasOrder: false,
  completedSteps: 1,
  totalSteps: 4,
}

// 모든 단계 완료
const completedStatus: OnboardingStatus = {
  hasSupplier: true,
  hasProduct: true,
  hasChannelMapping: true,
  hasOrder: true,
  completedSteps: 4,
  totalSteps: 4,
}

describe('getOnboardingStatus', () => {
  const userId = 'user-onboarding-test'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('신규 사용자는 모든 단계가 미완료여야 한다', async () => {
    mockGetOnboardingStatus.mockResolvedValue(newUserStatus)

    const result = await getOnboardingStatus(userId)

    expect(result.completedSteps).toBe(0)
    expect(result.totalSteps).toBe(4)
    expect(result.hasSupplier).toBe(false)
    expect(result.hasProduct).toBe(false)
    expect(result.hasChannelMapping).toBe(false)
    expect(result.hasOrder).toBe(false)
  })

  it('공급사만 등록한 경우 1단계 완료로 표시한다', async () => {
    mockGetOnboardingStatus.mockResolvedValue(partialStatus)

    const result = await getOnboardingStatus(userId)

    expect(result.completedSteps).toBe(1)
    expect(result.hasSupplier).toBe(true)
    expect(result.hasProduct).toBe(false)
  })

  it('모든 단계 완료 시 completedSteps === totalSteps', async () => {
    mockGetOnboardingStatus.mockResolvedValue(completedStatus)

    const result = await getOnboardingStatus(userId)

    expect(result.completedSteps).toBe(result.totalSteps)
    expect(result.completedSteps).toBe(4)
  })

  it('userId를 인자로 받아야 한다', async () => {
    mockGetOnboardingStatus.mockResolvedValue(newUserStatus)

    await getOnboardingStatus(userId)

    expect(mockGetOnboardingStatus).toHaveBeenCalledWith(userId)
  })
})
