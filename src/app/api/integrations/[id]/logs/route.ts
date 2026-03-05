import { NextRequest, NextResponse } from 'next/server'
import { getIntegrationById } from '@/lib/db/queries/integrations'
import { getSyncLogsByIntegration } from '@/lib/db/queries/sync-logs'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const integration = await getIntegrationById(id, userId)
  if (!integration) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const logs = await getSyncLogsByIntegration(id)
  return NextResponse.json(logs)
}
