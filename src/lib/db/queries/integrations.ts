import { db } from '@/lib/db'
import { channelIntegrations } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

export async function getIntegrationsByUser(userId: string) {
  return db.query.channelIntegrations.findMany({
    where: eq(channelIntegrations.userId, userId),
    orderBy: (t, { asc }) => [asc(t.createdAt)],
  })
}

export async function getIntegrationById(id: string, userId: string) {
  return db.query.channelIntegrations.findFirst({
    where: and(
      eq(channelIntegrations.id, id),
      eq(channelIntegrations.userId, userId),
    ),
  })
}

export async function getAutoSyncIntegrations() {
  return db.query.channelIntegrations.findMany({
    where: eq(channelIntegrations.autoSyncEnabled, true),
  })
}
