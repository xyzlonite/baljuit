'use client'

import { useState } from 'react'
import type { NotificationSetting } from '@/lib/db/schema'

interface NotificationSettingsProps {
  initialSettings: NotificationSetting
}

export function NotificationSettings({ initialSettings }: NotificationSettingsProps) {
  const [settings, setSettings] = useState({
    emailOnPurchaseOrderSent: initialSettings.emailOnPurchaseOrderSent,
    dailyReminderEnabled: initialSettings.dailyReminderEnabled,
    dailyReminderTime: initialSettings.dailyReminderTime ?? '18:00',
  })
  const [saving, setSaving] = useState(false)
  const [testSending, setTestSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch('/api/notifications/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (res.ok) {
        setMessage('설정이 저장되었습니다.')
      } else {
        setMessage('저장에 실패했습니다.')
      }
    } catch {
      setMessage('오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleTestNotification = async () => {
    setTestSending(true)
    setMessage(null)
    try {
      const res = await fetch('/api/notifications/test', {
        method: 'POST',
      })
      if (res.ok) {
        setMessage('테스트 알림이 발송되었습니다.')
      } else {
        setMessage('테스트 알림 발송에 실패했습니다.')
      }
    } catch {
      setMessage('오류가 발생했습니다.')
    } finally {
      setTestSending(false)
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-700">
          {message}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">이메일 알림</h2>
        <div className="space-y-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.emailOnPurchaseOrderSent}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  emailOnPurchaseOrderSent: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            <span className="text-sm text-slate-700">발주서 발송 시 이메일 알림</span>
          </label>

          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.dailyReminderEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    dailyReminderEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="text-sm text-slate-700">일일 발주 리마인더</span>
            </label>

            {settings.dailyReminderEnabled && (
              <div className="ml-7">
                <label className="block text-sm font-medium text-slate-700">
                  리마인더 시간
                </label>
                <input
                  type="time"
                  value={settings.dailyReminderTime}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      dailyReminderTime: e.target.value,
                    }))
                  }
                  className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleTestNotification}
          disabled={testSending}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {testSending ? '발송 중...' : '테스트 알림 보내기'}
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {saving ? '저장 중...' : '저장'}
        </button>
      </div>
    </div>
  )
}
