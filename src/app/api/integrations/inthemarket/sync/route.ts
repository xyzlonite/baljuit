import { NextRequest, NextResponse } from 'next/server'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { createSyncService } from '@/lib/integrations/inthemarket/sync.service'
import { z } from 'zod'

const syncSchema = z.object({
  integrationId: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = syncSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  // Verify user ownership
  const integrations = await getIntegrationsByUser(userId)
  const integration = integrations.find(
    (i) => i.id === parsed.data.integrationId,
  )

  if (!integration) {
    return NextResponse.json(
      { error: 'Integration not found' },
      { status: 404 },
    )
  }

  try {
    const service = await createSyncService(parsed.data.integrationId)
    const result = await service.syncAll()
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '동기화 실패' },
      { status: 500 },
    )
  }
}
