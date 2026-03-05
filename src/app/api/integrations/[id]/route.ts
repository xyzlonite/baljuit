import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { channelIntegrations } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getIntegrationById } from '@/lib/db/queries/integrations'
import { z } from 'zod'

// GET /api/integrations/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const integration = await getIntegrationById(id, userId)

  if (!integration) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Exclude credentials field
  const { credentialsEncrypted: _, ...safeIntegration } = integration
  return NextResponse.json(safeIntegration)
}

const updateSchema = z.object({
  syncIntervalMinutes: z.number().int().min(10).max(1440).optional(),
  autoSyncEnabled: z.boolean().optional(),
})

// PUT /api/integrations/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const [updated] = await db
    .update(channelIntegrations)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(
      and(
        eq(channelIntegrations.id, id),
        eq(channelIntegrations.userId, userId),
      ),
    )
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { credentialsEncrypted: _, ...safeUpdated } = updated
  return NextResponse.json(safeUpdated)
}

// DELETE /api/integrations/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await db
    .delete(channelIntegrations)
    .where(
      and(
        eq(channelIntegrations.id, id),
        eq(channelIntegrations.userId, userId),
      ),
    )

  return new NextResponse(null, { status: 204 })
}
