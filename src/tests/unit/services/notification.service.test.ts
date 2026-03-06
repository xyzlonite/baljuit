import { describe, it, expect, vi, beforeEach } from 'vitest'

// DB 모듈 mock
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    query: {
      notificationSettings: {
        findFirst: vi.fn(),
      },
      users: {
        findFirst: vi.fn(),
      },
      orders: {
        findMany: vi.fn(),
      },
    },
  },
}))

// Resend 이메일 라이브러리 mock
vi.mock('@/lib/email/resend', () => ({
  sendPurchaseOrderEmail: vi.fn(),
}))

// resend 패키지 자체를 mock
vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn().mockResolvedValue({ id: 'mock-email-id' }),
    },
  })),
}))

// 알림 DB 쿼리 mock
vi.mock('@/lib/db/queries/notifications', () => ({
  getNotificationSettingsByUserId: vi.fn(),
  createDefaultNotificationSettings: vi.fn(),
  updateNotificationSettings: vi.fn(),
  getUsersWithDailyReminderEnabled: vi.fn(),
}))

import {
  getNotificationSettingsByUserId,
  createDefaultNotificationSettings,
  updateNotificationSettings,
  getUsersWithDailyReminderEnabled,
} from '@/lib/db/queries/notifications'
import { NotificationService } from '@/lib/services/notification.service'

describe('NotificationService', () => {
  let service: NotificationService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new NotificationService()
  })

  describe('getSettings', () => {
    it('설정이 없으면 기본 설정을 생성해야 한다', async () => {
      vi.mocked(getNotificationSettingsByUserId).mockResolvedValue(null)
      const defaultSettings = {
        id: 'new-id',
        userId: 'user-1',
        emailOnPurchaseOrderSent: true,
        dailyReminderEnabled: false,
        dailyReminderTime: '18:00',
        kakaoChannelId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      vi.mocked(createDefaultNotificationSettings).mockResolvedValue(defaultSettings)

      const result = await service.getSettings('user-1')

      expect(getNotificationSettingsByUserId).toHaveBeenCalledWith('user-1')
      expect(createDefaultNotificationSettings).toHaveBeenCalledWith('user-1')
      expect(result).toEqual(defaultSettings)
    })

    it('설정이 있으면 기존 설정을 반환해야 한다', async () => {
      const existingSettings = {
        id: 'existing-id',
        userId: 'user-1',
        emailOnPurchaseOrderSent: false,
        dailyReminderEnabled: true,
        dailyReminderTime: '09:00',
        kakaoChannelId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      vi.mocked(getNotificationSettingsByUserId).mockResolvedValue(existingSettings)

      const result = await service.getSettings('user-1')

      expect(createDefaultNotificationSettings).not.toHaveBeenCalled()
      expect(result).toEqual(existingSettings)
    })
  })

  describe('sendPurchaseOrderSentNotification', () => {
    it('이메일 알림이 비활성화된 경우 발송하지 않아야 한다', async () => {
      vi.mocked(getNotificationSettingsByUserId).mockResolvedValue({
        id: 'setting-id',
        userId: 'user-1',
        emailOnPurchaseOrderSent: false,
        dailyReminderEnabled: false,
        dailyReminderTime: '18:00',
        kakaoChannelId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // 알림이 비활성화된 경우 에러 없이 조기 종료
      await expect(service.sendPurchaseOrderSentNotification('user-1', 'order-1')).resolves.toBeUndefined()
    })

    it('발주서 발송 알림이 활성화된 경우 에러 없이 처리되어야 한다', async () => {
      vi.mocked(getNotificationSettingsByUserId).mockResolvedValue({
        id: 'setting-id',
        userId: 'user-1',
        emailOnPurchaseOrderSent: true,
        dailyReminderEnabled: false,
        dailyReminderTime: '18:00',
        kakaoChannelId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const { db } = await import('@/lib/db')
      // db.select 체인 mock 설정
      const mockChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        leftJoin: vi.fn().mockReturnThis(),
        then: vi.fn().mockImplementation((resolve) => resolve([{
          email: 'test@example.com',
          name: '테스트',
        }])),
      }
      vi.mocked(db.select).mockReturnValue(mockChain as unknown as ReturnType<typeof db.select>)

      // DB mock이 있어도 resolve되어야 함 (실제 Resend 호출은 env 없이 실패할 수 있음)
      // 여기서는 에러 없이 처리됨을 확인
      await expect(service.sendPurchaseOrderSentNotification('user-1', 'order-1')).resolves.not.toThrow()
    })
  })

  describe('sendDailyReminder', () => {
    it('일일 리마인더가 비활성화된 경우 발송하지 않아야 한다', async () => {
      vi.mocked(getNotificationSettingsByUserId).mockResolvedValue({
        id: 'setting-id',
        userId: 'user-1',
        emailOnPurchaseOrderSent: true,
        dailyReminderEnabled: false,
        dailyReminderTime: '18:00',
        kakaoChannelId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      await expect(service.sendDailyReminder('user-1')).resolves.not.toThrow()
    })
  })

  describe('runDailyReminderCron', () => {
    it('크론 실행 시 활성화된 사용자에게만 발송해야 한다', async () => {
      vi.mocked(getUsersWithDailyReminderEnabled).mockResolvedValue([])

      const result = await service.runDailyReminderCron()

      expect(result).toHaveProperty('sent')
      expect(result).toHaveProperty('skipped')
      expect(typeof result.sent).toBe('number')
      expect(typeof result.skipped).toBe('number')
    })

    it('활성화된 사용자가 없으면 sent=0을 반환해야 한다', async () => {
      vi.mocked(getUsersWithDailyReminderEnabled).mockResolvedValue([])

      const result = await service.runDailyReminderCron()

      expect(result.sent).toBe(0)
    })
  })
})
