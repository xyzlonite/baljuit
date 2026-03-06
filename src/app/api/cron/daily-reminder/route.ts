import { NextResponse } from 'next/server'
import { notificationService } from '@/lib/services/notification.service'

// @MX:ANCHOR: 일일 리마인더 크론 엔드포인트
// @MX:REASON: Vercel 크론에서 호출하는 보안 엔드포인트 (CRON_SECRET 검증 필수)
export async function GET(request: Request): Promise<NextResponse> {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await notificationService.runDailyReminderCron()
  return NextResponse.json(result)
}
