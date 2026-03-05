import { NextRequest, NextResponse } from 'next/server'
import { getAutoSyncIntegrations } from '@/lib/db/queries/integrations'
import { createSyncService } from '@/lib/integrations/inthemarket/sync.service'

export const maxDuration = 300 // 5 minutes (Vercel Pro)

export async function POST(request: NextRequest) {
  // Cron authentication
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const integrations = await getAutoSyncIntegrations()
  const inthemarket = integrations.filter((i) => i.channel === 'inthemarket')

  const results = await Promise.allSettled(
    inthemarket.map(async (integration) => {
      const service = await createSyncService(integration.id)
      return service.syncAll()
    }),
  )

  const summary = {
    total: inthemarket.length,
    success: results.filter((r) => r.status === 'fulfilled').length,
    failed: results.filter((r) => r.status === 'rejected').length,
  }

  return NextResponse.json(summary)
}
