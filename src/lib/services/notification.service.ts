import { Resend } from 'resend'
import {
  getNotificationSettingsByUserId,
  createDefaultNotificationSettings,
  updateNotificationSettings,
  getUsersWithDailyReminderEnabled,
} from '@/lib/db/queries/notifications'
import { getPurchaseOrderSentEmail } from '@/lib/email/templates/purchase-order-sent'
import { getDailyReminderEmail } from '@/lib/email/templates/daily-reminder'
import type { NotificationSetting } from '@/lib/db/schema'

// Resend lazy 초기화
let _resend: Resend | null = null
function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}

// @MX:ANCHOR: 알림 서비스 클래스
// @MX:REASON: API 라우트와 크론 엔드포인트에서 공통으로 사용하는 알림 처리 핵심 서비스
export class NotificationService {
  async getSettings(userId: string): Promise<NotificationSetting> {
    const existing = await getNotificationSettingsByUserId(userId)
    if (existing) {
      return existing
    }
    return createDefaultNotificationSettings(userId)
  }

  async updateSettings(
    userId: string,
    data: Partial<Pick<NotificationSetting, 'emailOnPurchaseOrderSent' | 'dailyReminderEnabled' | 'dailyReminderTime' | 'kakaoChannelId'>>,
  ): Promise<NotificationSetting> {
    // 설정이 없으면 먼저 생성
    await this.getSettings(userId)
    return updateNotificationSettings(userId, data)
  }

  async sendPurchaseOrderSentNotification(
    userId: string,
    purchaseOrderId: string,
  ): Promise<void> {
    const settings = await getNotificationSettingsByUserId(userId)
    if (!settings?.emailOnPurchaseOrderSent) {
      return
    }

    const { db } = await import('@/lib/db')
    const { users, purchaseOrders, suppliers } = await import('@/lib/db/schema')
    const { eq } = await import('drizzle-orm')

    // 사용자 이메일 조회
    const userResult = await db
      .select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (!userResult[0]) return

    // 발주서 조회
    const poResult = await db
      .select({
        totalAmount: purchaseOrders.totalAmount,
        sentAt: purchaseOrders.sentAt,
        supplierName: suppliers.name,
      })
      .from(purchaseOrders)
      .leftJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
      .where(eq(purchaseOrders.id, purchaseOrderId))
      .limit(1)

    if (!poResult[0]) return

    const { subject, html } = getPurchaseOrderSentEmail({
      supplierName: poResult[0].supplierName ?? '공급업체',
      totalAmount: poResult[0].totalAmount ?? '0',
      date: poResult[0].sentAt
        ? poResult[0].sentAt.toLocaleDateString('ko-KR')
        : new Date().toLocaleDateString('ko-KR'),
    })

    const resend = getResend()
    await resend.emails.send({
      from: 'noreply@baljuit.com',
      to: userResult[0].email,
      subject,
      html,
    })
  }

  async sendDailyReminder(userId: string): Promise<void> {
    const settings = await getNotificationSettingsByUserId(userId)
    if (!settings?.dailyReminderEnabled) {
      return
    }

    const { db } = await import('@/lib/db')
    const { users, orders } = await import('@/lib/db/schema')
    const { eq, and } = await import('drizzle-orm')

    const userResult = await db
      .select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (!userResult[0]) return

    // 미발주(pending) 주문 수 조회
    const { sql } = await import('drizzle-orm')
    const pendingOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          sql`${orders.userId} = ${userId}::uuid`,
          eq(orders.status, 'pending'),
        ),
      )

    const pendingCount = pendingOrders.length
    if (pendingCount === 0) return

    const { subject, html } = getDailyReminderEmail({
      pendingCount,
      userName: userResult[0].name ?? userResult[0].email,
    })

    const resend = getResend()
    await resend.emails.send({
      from: 'noreply@baljuit.com',
      to: userResult[0].email,
      subject,
      html,
    })
  }

  async runDailyReminderCron(): Promise<{ sent: number; skipped: number }> {
    const usersWithReminder = await getUsersWithDailyReminderEnabled()

    if (usersWithReminder.length === 0) {
      return { sent: 0, skipped: 0 }
    }

    // 현재 시간 (KST 기준 HH:MM)
    const now = new Date()
    const kstHour = (now.getUTCHours() + 9) % 24
    const kstMinute = now.getUTCMinutes()
    const currentTime = `${String(kstHour).padStart(2, '0')}:${String(kstMinute).padStart(2, '0')}`

    let sent = 0
    let skipped = 0

    await Promise.allSettled(
      usersWithReminder.map(async (user) => {
        // 시간 매칭 확인 (시간 단위로 비교)
        const reminderHour = user.dailyReminderTime?.split(':')[0]
        const currentHour = currentTime.split(':')[0]

        if (reminderHour !== currentHour) {
          skipped++
          return
        }

        try {
          await this.sendDailyReminder(user.userId)
          sent++
        } catch {
          skipped++
        }
      }),
    )

    return { sent, skipped }
  }
}

export const notificationService = new NotificationService()
