import { db } from '@/lib/db'
import { syncLogs } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function getSyncLogsByIntegration(
  integrationId: string,
  limit = 20,
) {
  return db.query.syncLogs.findMany({
    where: eq(syncLogs.integrationId, integrationId),
    orderBy: [desc(syncLogs.startedAt)],
    limit,
  })
}
