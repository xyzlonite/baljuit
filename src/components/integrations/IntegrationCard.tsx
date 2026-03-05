import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw, Settings } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'

interface IntegrationCardProps {
  id: string
  channel: string
  autoSyncEnabled: boolean
  lastSyncedAt: Date | null
  lastSyncStatus: string | null
}

const CHANNEL_NAMES: Record<string, string> = {
  inthemarket: '인더마켓 (온누리몰)',
}

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'destructive' | 'outline'> = {
  success: 'success',
  partial: 'warning',
  failed: 'destructive',
  running: 'outline',
}

const STATUS_LABELS: Record<string, string> = {
  success: '성공',
  partial: '일부 성공',
  failed: '실패',
  running: '진행 중',
}

export function IntegrationCard({
  id: _id,
  channel,
  autoSyncEnabled,
  lastSyncedAt,
  lastSyncStatus,
}: IntegrationCardProps) {
  const channelName = CHANNEL_NAMES[channel] ?? channel
  const statusVariant = lastSyncStatus ? (STATUS_VARIANTS[lastSyncStatus] ?? 'outline') : 'outline'
  const statusLabel = lastSyncStatus ? (STATUS_LABELS[lastSyncStatus] ?? lastSyncStatus) : '미실행'

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{channelName}</CardTitle>
          <div className="flex items-center gap-2">
            {autoSyncEnabled && (
              <Badge variant="success">자동 동기화</Badge>
            )}
            {lastSyncStatus && (
              <Badge variant={statusVariant}>{statusLabel}</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-500">
          {lastSyncedAt
            ? `마지막 동기화: ${formatDistanceToNow(lastSyncedAt, { addSuffix: true, locale: ko })}`
            : '아직 동기화하지 않았습니다'}
        </p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/integrations/${channel}`}>
            <Settings className="mr-1 h-4 w-4" />
            설정
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/integrations/${channel}/logs`}>
            <RefreshCw className="mr-1 h-4 w-4" />
            동기화 이력
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
