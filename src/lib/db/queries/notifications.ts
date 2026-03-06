import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { notificationSettings } from '@/lib/db/schema'
import type { NotificationSetting } from '@/lib/db/schema'

// @MX:ANCHOR: 알림 설정 조회 함수
// @MX:REASON: NotificationService에서 호출되는 주요 DB 접근 포인트
export async function getNotificationSettingsByUserId(
  userId: string,
): Promise<NotificationSetting | null> {
  const result = await db
    .select()
    .from(notificationSettings)
    .where(eq(notificationSettings.userId, userId))
    .limit(1)

  return result[0] ?? null
}

export async function createDefaultNotificationSettings(
  userId: string,
): Promise<NotificationSetting> {
  const result = await db
    .insert(notificationSettings)
    .values({
      userId,
      emailOnPurchaseOrderSent: true,
      dailyReminderEnabled: false,
      dailyReminderTime: '18:00',
    })
    .returning()

  return result[0]
}

export async function updateNotificationSettings(
  userId: string,
  data: Partial<Pick<NotificationSetting, 'emailOnPurchaseOrderSent' | 'dailyReminderEnabled' | 'dailyReminderTime' | 'kakaoChannelId'>>,
): Promise<NotificationSetting> {
  const result = await db
    .update(notificationSettings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(notificationSettings.userId, userId))
    .returning()

  return result[0]
}

export interface UserWithReminderSettings {
  userId: string
  email: string
  name: string | null
  dailyReminderTime: string | null
}

export async function getUsersWithDailyReminderEnabled(): Promise<UserWithReminderSettings[]> {
  const { users } = await import('@/lib/db/schema')

  const result = await db
    .select({
      userId: notificationSettings.userId,
      email: users.email,
      name: users.name,
      dailyReminderTime: notificationSettings.dailyReminderTime,
    })
    .from(notificationSettings)
    .innerJoin(users, eq(notificationSettings.userId, users.id))
    .where(eq(notificationSettings.dailyReminderEnabled, true))

  return result
}
