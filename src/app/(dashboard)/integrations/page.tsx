export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { IntegrationCard } from '@/components/integrations/IntegrationCard'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { Plus } from 'lucide-react'

// TODO: Auth.js v5 세션에서 userId 추출
async function getUserId(): Promise<string> {
  return 'demo-user-id'
}

export default async function IntegrationsPage() {
  const userId = await getUserId()
  const integrations = await getIntegrationsByUser(userId).catch(() => [])

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">채널 연동</h1>
          <p className="mt-1 text-sm text-slate-500">
            판매 채널을 연동하여 주문·상품·리뷰를 자동으로 수집합니다
          </p>
        </div>
        <Button asChild>
          <Link href="/integrations/inthemarket">
            <Plus className="mr-2 h-4 w-4" />
            채널 추가
          </Link>
        </Button>
      </div>

      {integrations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center">
          <p className="text-slate-500">연동된 채널이 없습니다</p>
          <Button className="mt-4" asChild>
            <Link href="/integrations/inthemarket">인더마켓 연동 시작</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {integrations.map((integration) => (
            <IntegrationCard
              key={integration.id}
              id={integration.id}
              channel={integration.channel}
              autoSyncEnabled={integration.autoSyncEnabled ?? false}
              lastSyncedAt={integration.lastSyncedAt}
              lastSyncStatus={integration.lastSyncStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}
