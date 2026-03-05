'use client'
import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Loader2, CheckCircle, XCircle, RefreshCw } from 'lucide-react'

interface InthemarketSettingsProps {
  integrationId?: string
  autoSyncEnabled?: boolean
  syncIntervalMinutes?: number
}

interface SyncResult {
  orders?: { synced: number }
  products?: { synced: number }
  reviews?: { synced: number }
}

export function InthemarketSettings({
  integrationId,
  autoSyncEnabled: initialAutoSync = false,
  syncIntervalMinutes: _initialInterval = 30,
}: InthemarketSettingsProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [autoSync, setAutoSync] = useState(initialAutoSync)
  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [testMessage, setTestMessage] = useState('')
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)

  async function handleTest() {
    setTestStatus('loading')
    setTestMessage('')
    try {
      const res = await fetch('/api/integrations/inthemarket/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = (await res.json()) as { success: boolean; message: string }
      setTestStatus(data.success ? 'success' : 'error')
      setTestMessage(data.message)
    } catch {
      setTestStatus('error')
      setTestMessage('연결 중 오류가 발생했습니다')
    }
  }

  async function handleSave() {
    const url = integrationId ? `/api/integrations/${integrationId}` : '/api/integrations'
    const method = integrationId ? 'PUT' : 'POST'
    const body = integrationId
      ? { autoSyncEnabled: autoSync, syncIntervalMinutes: 30 }
      : {
          channel: 'inthemarket',
          credentials: { username, password },
          autoSyncEnabled: autoSync,
          syncIntervalMinutes: 30,
        }

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    window.location.href = '/integrations'
  }

  async function handleSync() {
    if (!integrationId) return
    setSyncStatus('loading')
    setSyncResult(null)
    try {
      const res = await fetch('/api/integrations/inthemarket/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integrationId }),
      })
      const data = (await res.json()) as SyncResult
      setSyncStatus(res.ok ? 'success' : 'error')
      setSyncResult(data)
    } catch {
      setSyncStatus('error')
    }
  }

  return (
    <div className="space-y-6">
      {!integrationId && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">로그인 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">관리자 아이디</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="inthemarket 관리자 아이디"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleTest}
                disabled={!username || !password || testStatus === 'loading'}
              >
                {testStatus === 'loading' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                연결 테스트
              </Button>
              {testStatus === 'success' && (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle className="h-4 w-4" /> {testMessage}
                </span>
              )}
              {testStatus === 'error' && (
                <span className="flex items-center gap-1 text-sm text-red-600">
                  <XCircle className="h-4 w-4" /> {testMessage}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">동기화 설정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">자동 동기화</p>
              <p className="text-sm text-slate-500">30분마다 자동으로 주문/상품/리뷰를 수집합니다</p>
            </div>
            <Switch
              checked={autoSync}
              onCheckedChange={setAutoSync}
            />
          </div>
        </CardContent>
      </Card>

      {integrationId && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">수동 동기화</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleSync}
              disabled={syncStatus === 'loading'}
            >
              {syncStatus === 'loading' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              지금 동기화
            </Button>
            {syncResult !== null && syncStatus === 'success' && (
              <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm">
                <p className="font-medium text-green-700">동기화 완료</p>
                <ul className="mt-1 space-y-0.5 text-green-600">
                  <li>주문: {syncResult.orders?.synced ?? 0}건 수집</li>
                  <li>상품: {syncResult.products?.synced ?? 0}건 수집</li>
                  <li>리뷰/문의: {syncResult.reviews?.synced ?? 0}건 수집</li>
                </ul>
              </div>
            )}
            {syncStatus === 'error' && (
              <p className="text-sm text-red-600">동기화 중 오류가 발생했습니다</p>
            )}
          </CardContent>
        </Card>
      )}

      <Button onClick={handleSave}>
        {integrationId ? '설정 저장' : '연동 등록'}
      </Button>
    </div>
  )
}
