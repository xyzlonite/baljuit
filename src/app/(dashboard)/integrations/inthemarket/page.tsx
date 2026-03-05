export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { InthemarketSettings } from '@/components/integrations/InthemarketSettings'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { ArrowLeft } from 'lucide-react'

// TODO: Auth.js v5 세션에서 userId 추출
async function getUserId(): Promise<string> {
  return 'demo-user-id'
}

export default async function InthemarketPage() {
  const userId = await getUserId()
  const integrations = await getIntegrationsByUser(userId).catch(() => [])
  const existing = integrations.find((i) => i.channel === 'inthemarket')

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/integrations">
            <ArrowLeft className="mr-2 h-4 w-4" />
            채널 목록
          </Link>
        </Button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">인더마켓 연동</h1>
        <p className="mt-1 text-sm text-slate-500">
          온누리몰(inthemarket.co.kr) 관리자 계정을 연동합니다
        </p>
      </div>

      <InthemarketSettings
        integrationId={existing?.id}
        autoSyncEnabled={existing?.autoSyncEnabled ?? false}
        syncIntervalMinutes={existing?.syncIntervalMinutes ?? 30}
      />
    </div>
  )
}
