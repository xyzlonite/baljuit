export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { SyncLogTable } from '@/components/integrations/SyncLogTable'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { getSyncLogsByIntegration } from '@/lib/db/queries/sync-logs'
import { ArrowLeft } from 'lucide-react'

// TODO: Auth.js v5 세션에서 userId 추출
async function getUserId(): Promise<string> {
  return 'demo-user-id'
}

export default async function InthemarketLogsPage() {
  const userId = await getUserId()
  const integrations = await getIntegrationsByUser(userId).catch(() => [])
  const integration = integrations.find((i) => i.channel === 'inthemarket')
  const logs = integration
    ? await getSyncLogsByIntegration(integration.id).catch(() => [])
    : []

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/integrations/inthemarket">
            <ArrowLeft className="mr-2 h-4 w-4" />
            인더마켓 설정
          </Link>
        </Button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">동기화 이력</h1>
        <p className="mt-1 text-sm text-slate-500">
          인더마켓 동기화 실행 결과를 확인합니다
        </p>
      </div>

      <SyncLogTable
        logs={logs.map((log) => ({
          ...log,
          startedAt: log.startedAt instanceof Date ? log.startedAt : new Date(log.startedAt),
          completedAt: log.completedAt
            ? log.completedAt instanceof Date
              ? log.completedAt
              : new Date(log.completedAt)
            : null,
        }))}
      />
    </div>
  )
}
