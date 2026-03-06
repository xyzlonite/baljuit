import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { notificationService } from '@/lib/services/notification.service'
import { NotificationSettings } from '@/components/settings/NotificationSettings'

export default async function NotificationsSettingsPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const settings = await notificationService.getSettings(session.user.id)

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">알림 설정</h1>
      <NotificationSettings initialSettings={settings} />
    </div>
  )
}
