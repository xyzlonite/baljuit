import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { notificationService } from '@/lib/services/notification.service'

export async function GET(): Promise<NextResponse> {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const settings = await notificationService.getSettings(session.user.id)
  return NextResponse.json(settings)
}

export async function PUT(request: Request): Promise<NextResponse> {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json() as {
    emailOnPurchaseOrderSent?: boolean
    dailyReminderEnabled?: boolean
    dailyReminderTime?: string
    kakaoChannelId?: string | null
  }

  const updated = await notificationService.updateSettings(session.user.id, body)
  return NextResponse.json(updated)
}
