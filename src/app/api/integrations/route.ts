import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { channelIntegrations } from '@/lib/db/schema'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { encrypt } from '@/lib/crypto/credentials'
import { z } from 'zod'

// GET /api/integrations - list integrations
export async function GET(request: NextRequest) {
  // TODO: extract userId from Auth.js session
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const integrations = await getIntegrationsByUser(userId)
  return NextResponse.json(integrations)
}

const createSchema = z.object({
  channel: z.enum(['inthemarket']),
  credentials: z.object({
    username: z.string().min(1),
    password: z.string().min(1),
  }),
  syncIntervalMinutes: z.number().int().min(10).max(1440).default(30),
  autoSyncEnabled: z.boolean().default(false),
})

// POST /api/integrations - register channel
export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { channel, credentials, syncIntervalMinutes, autoSyncEnabled } =
    parsed.data
  const credentialsEncrypted = await encrypt(JSON.stringify(credentials))

  const [integration] = await db
    .insert(channelIntegrations)
    .values({
      userId,
      channel,
      credentialsEncrypted,
      syncIntervalMinutes,
      autoSyncEnabled,
    })
    .returning()

  return NextResponse.json(integration, { status: 201 })
}
