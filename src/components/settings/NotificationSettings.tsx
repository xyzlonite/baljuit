'use client'

import { useState } from 'react'
import type { NotificationSetting } from '@/lib/db/schema'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Bell, Mail, Clock, Lock, Loader2, CheckCircle, XCircle } from 'lucide-react'

interface NotificationSettingsProps {
  initialSettings: NotificationSetting
}

// 발주 마감 시간 옵션 (6시 ~ 23시)
const HOUR_OPTIONS = Array.from({ length: 18 }, (_, i) => {
  const hour = i + 6
  const label = `${hour.toString().padStart(2, '0')}:00`
  return { value: label, label: `오후 ${hour >= 13 ? hour - 12 : hour}시` + (hour >= 13 ? '' : hour === 12 ? '' : '') }
})

type MessageStatus = 'success' | 'error' | null

export function NotificationSettings({ initialSettings }: NotificationSettingsProps) {
  const [settings, setSettings] = useState({
    emailOnPurchaseOrderSent: initialSettings.emailOnPurchaseOrderSent,
    dailyReminderEnabled: initialSettings.dailyReminderEnabled,
    dailyReminderTime: initialSettings.dailyReminderTime ?? '18:00',
  })
  const [saving, setSaving] = useState(false)
  const [testSending, setTestSending] = useState(false)
  const [messageStatus, setMessageStatus] = useState<MessageStatus>(null)
  const [messageText, setMessageText] = useState('')

  const showMessage = (status: MessageStatus, text: string) => {
    setMessageStatus(status)
    setMessageText(text)
    setTimeout(() => setMessageStatus(null), 4000)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/notifications/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (res.ok) {
        showMessage('success', '설정이 저장되었습니다.')
      } else {
        showMessage('error', '저장에 실패했습니다.')
      }
    } catch {
      showMessage('error', '오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleTestNotification = async () => {
    setTestSending(true)
    try {
      const res = await fetch('/api/notifications/test', {
        method: 'POST',
      })
      if (res.ok) {
        showMessage('success', '테스트 알림이 발송되었습니다.')
      } else {
        showMessage('error', '테스트 알림 발송에 실패했습니다.')
      }
    } catch {
      showMessage('error', '오류가 발생했습니다.')
    } finally {
      setTestSending(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 상태 메시지 */}
      {messageStatus && (
        <Alert variant={messageStatus === 'error' ? 'destructive' : 'default'} className={messageStatus === 'success' ? 'border-green-200 bg-green-50 text-green-800' : ''}>
          {messageStatus === 'success' ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          <AlertDescription>{messageText}</AlertDescription>
        </Alert>
      )}

      {/* 이메일 알림 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-500" />
            <CardTitle className="text-base">이메일 알림</CardTitle>
          </div>
          <CardDescription>발주 관련 이메일 알림을 설정합니다</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-purchase-order">발주서 발송 알림</Label>
              <p className="text-xs text-slate-500">발주서를 이메일로 발송할 때 확인 메일을 받습니다</p>
            </div>
            <Switch
              id="email-purchase-order"
              checked={settings.emailOnPurchaseOrderSent}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, emailOnPurchaseOrderSent: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* 발주 마감 알림 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <CardTitle className="text-base">발주 마감 알림</CardTitle>
          </div>
          <CardDescription>매일 지정한 시간에 발주 마감 리마인더를 받습니다</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="daily-reminder">일일 리마인더</Label>
              <p className="text-xs text-slate-500">발주 마감 전 알림을 받습니다</p>
            </div>
            <Switch
              id="daily-reminder"
              checked={settings.dailyReminderEnabled}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, dailyReminderEnabled: checked }))
              }
            />
          </div>

          {settings.dailyReminderEnabled && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>알림 시간</Label>
                  <p className="text-xs text-slate-500">매일 이 시간에 알림을 발송합니다</p>
                </div>
                <Select
                  value={settings.dailyReminderTime}
                  onValueChange={(value) =>
                    setSettings((prev) => ({ ...prev, dailyReminderTime: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HOUR_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 카카오 알림톡 (베이직+ 잠금) */}
      <Card className="opacity-60">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-slate-500" />
            <CardTitle className="text-base">카카오 알림톡</CardTitle>
            <span className="ml-auto flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              <Lock className="h-3 w-3" />
              베이직+
            </span>
          </div>
          <CardDescription>카카오 채널을 통해 알림을 받습니다</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-slate-50 p-4 text-center">
            <p className="text-sm text-slate-500">베이직+ 플랜에서 이용할 수 있습니다</p>
            <Button variant="outline" size="sm" className="mt-2" disabled>
              플랜 업그레이드
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 저장 버튼 */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={handleTestNotification}
          disabled={testSending}
        >
          {testSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {testSending ? '발송 중...' : '테스트 알림 발송'}
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
        >
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {saving ? '저장 중...' : '설정 저장'}
        </Button>
      </div>
    </div>
  )
}
