import { db } from '@/lib/db'
import {
  orders,
  orderItems,
  channelProductMappings,
  channelReviews,
  channelIntegrations,
  syncLogs,
} from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { decrypt } from '@/lib/crypto/credentials'
import { getSession } from './session'
import { scrapeOrders } from './scrapers/orders.scraper'
import { scrapeProducts } from './scrapers/products.scraper'
import { scrapeReviews } from './scrapers/reviews.scraper'
import { groupOrdersByOrderNo } from './mappers/order.mapper'
import { mapProduct } from './mappers/product.mapper'
import { mapReview } from './mappers/review.mapper'
import type {
  InthemarketCredentials,
  InthemarketSession,
  InthemarketSyncResult,
} from './types'
import { format, subDays } from 'date-fns'

export class InthemarketSyncService {
  constructor(
    private readonly integrationId: string,
    private readonly userId: string,
    private readonly credentials: InthemarketCredentials,
  ) {}

  async syncAll(): Promise<InthemarketSyncResult> {
    const startedAt = new Date()

    // Acquire session
    const session = await getSession(this.credentials)

    // Sync date range: last 7 days
    const endDate = format(new Date(), 'yyyy-MM-dd')
    const startDate = format(subDays(new Date(), 7), 'yyyy-MM-dd')

    // Run each sync independently (continue even if one fails)
    const [ordersResult, productsResult, reviewsResult] =
      await Promise.allSettled([
        this.syncOrders(session, startDate, endDate),
        this.syncProducts(session),
        this.syncReviews(session),
      ])

    const result: InthemarketSyncResult = {
      orders: this.extractResult(ordersResult),
      products: this.extractResult(productsResult),
      reviews: this.extractResult(reviewsResult),
      startedAt,
      completedAt: new Date(),
    }

    // Update status
    const hasError =
      ordersResult.status === 'rejected' ||
      productsResult.status === 'rejected' ||
      reviewsResult.status === 'rejected'
    const allFailed =
      ordersResult.status === 'rejected' &&
      productsResult.status === 'rejected' &&
      reviewsResult.status === 'rejected'

    await db
      .update(channelIntegrations)
      .set({
        lastSyncedAt: result.completedAt,
        lastSyncStatus: allFailed ? 'failed' : hasError ? 'partial' : 'success',
        updatedAt: result.completedAt,
      })
      .where(eq(channelIntegrations.id, this.integrationId))

    return result
  }

  private async syncOrders(
    session: InthemarketSession,
    startDate: string,
    endDate: string,
  ): Promise<{ synced: number; skipped: number; errors: number }> {
    const logId = await this.startSyncLog('orders')
    let synced = 0,
      skipped = 0,
      errors = 0

    try {
      const rawOrders = await scrapeOrders(session, startDate, endDate)
      const mappedOrders = groupOrdersByOrderNo(rawOrders)

      for (const order of mappedOrders) {
        try {
          // Check for duplicates
          const existing = await db.query.orders.findFirst({
            where: and(
              eq(orders.userId, this.userId),
              eq(orders.channel, 'inthemarket'),
              eq(orders.channelOrderId, order.channelOrderId),
            ),
          })

          if (existing) {
            skipped++
            continue
          }

          // Save order
          const [insertedOrder] = await db
            .insert(orders)
            .values({
              userId: this.userId,
              channel: order.channel,
              channelOrderId: order.channelOrderId,
              status: order.status,
              orderedAt: order.orderedAt,
              buyerName: order.buyerName,
              buyerPhone: order.buyerPhone,
              receiverName: order.receiverName,
              receiverPhone: order.receiverPhone,
              receiverAddress: order.receiverAddress,
              deliveryMemo: order.deliveryMemo,
              totalAmount: String(order.totalAmount),
              rawData: order.rawData,
            })
            .returning()

          // Save order items
          if (insertedOrder) {
            await db.insert(orderItems).values(
              order.items.map((item) => ({
                orderId: insertedOrder.id,
                channelProductId: item.channelProductId,
                channelProductName: item.channelProductName,
                quantity: item.quantity,
                unitPrice: String(item.unitPrice),
                totalPrice: String(item.totalPrice),
              })),
            )
          }

          synced++
        } catch {
          errors++
        }
      }

      await this.completeSyncLog(logId, 'success', synced, skipped)
    } catch (err) {
      await this.completeSyncLog(
        logId,
        'failed',
        synced,
        skipped,
        err instanceof Error ? err.message : String(err),
      )
      throw err
    }

    return { synced, skipped, errors }
  }

  private async syncProducts(
    session: InthemarketSession,
  ): Promise<{ synced: number; skipped: number; errors: number }> {
    const logId = await this.startSyncLog('products')
    const skipped = 0
    let synced = 0,
      errors = 0

    try {
      const rawProducts = await scrapeProducts(session)

      for (const raw of rawProducts) {
        try {
          const mapped = mapProduct(raw)

          // upsert: based on channel + channelProductId
          await db
            .insert(channelProductMappings)
            .values({
              productId: '00000000-0000-0000-0000-000000000000', // placeholder - requires manual mapping
              channel: mapped.channel,
              channelProductId: mapped.channelProductId,
              channelProductCode: mapped.channelProductCode,
              channelProductName: mapped.channelProductName,
              channelSellPrice: String(mapped.channelSellPrice),
              channelStock: mapped.channelStock,
              lastSyncedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: [
                channelProductMappings.channel,
                channelProductMappings.channelProductId,
              ],
              set: {
                channelProductName: mapped.channelProductName,
                channelSellPrice: String(mapped.channelSellPrice),
                channelStock: mapped.channelStock,
                lastSyncedAt: new Date(),
                updatedAt: new Date(),
              },
            })

          synced++
        } catch {
          errors++
        }
      }

      await this.completeSyncLog(logId, 'success', synced, skipped)
    } catch (err) {
      await this.completeSyncLog(
        logId,
        'failed',
        synced,
        skipped,
        err instanceof Error ? err.message : String(err),
      )
      throw err
    }

    return { synced, skipped, errors }
  }

  private async syncReviews(
    session: InthemarketSession,
  ): Promise<{ synced: number; skipped: number; errors: number }> {
    const logId = await this.startSyncLog('reviews')
    let synced = 0,
      skipped = 0,
      errors = 0

    try {
      const rawReviews = await scrapeReviews(session)

      for (const raw of rawReviews) {
        try {
          const mapped = mapReview(raw)

          // Check for duplicates
          const existing = await db.query.channelReviews.findFirst({
            where: and(
              eq(channelReviews.userId, this.userId),
              eq(channelReviews.channel, 'inthemarket'),
              eq(channelReviews.channelItemId, mapped.channelItemId),
            ),
          })

          if (existing) {
            // Update reply status if changed
            if (mapped.isReplied !== existing.isReplied) {
              await db
                .update(channelReviews)
                .set({ isReplied: mapped.isReplied, updatedAt: new Date() })
                .where(eq(channelReviews.id, existing.id))
            }
            skipped++
            continue
          }

          await db.insert(channelReviews).values({
            userId: this.userId,
            channel: mapped.channel,
            channelItemId: mapped.channelItemId,
            type: mapped.type,
            title: mapped.title,
            content: mapped.content,
            authorName: mapped.authorName,
            rating: mapped.rating,
            isReplied: mapped.isReplied,
            tags: mapped.tags,
            rawData: mapped.rawData,
          })

          synced++
        } catch {
          errors++
        }
      }

      await this.completeSyncLog(logId, 'success', synced, skipped)
    } catch (err) {
      await this.completeSyncLog(
        logId,
        'failed',
        synced,
        skipped,
        err instanceof Error ? err.message : String(err),
      )
      throw err
    }

    return { synced, skipped, errors }
  }

  private async startSyncLog(syncType: string): Promise<string> {
    const [log] = await db
      .insert(syncLogs)
      .values({
        integrationId: this.integrationId,
        syncType,
        status: 'running',
        startedAt: new Date(),
      })
      .returning()
    return log?.id ?? ''
  }

  private async completeSyncLog(
    logId: string,
    status: string,
    synced: number,
    skipped: number,
    errorMessage?: string,
  ): Promise<void> {
    if (!logId) return
    await db
      .update(syncLogs)
      .set({
        status,
        itemsSynced: synced,
        itemsSkipped: skipped,
        errorMessage: errorMessage ?? null,
        completedAt: new Date(),
      })
      .where(eq(syncLogs.id, logId))
  }

  private extractResult(
    settled: PromiseSettledResult<{
      synced: number
      skipped: number
      errors: number
    }>,
  ): { synced: number; skipped: number; errors: number } {
    if (settled.status === 'fulfilled') return settled.value
    return { synced: 0, skipped: 0, errors: 1 }
  }
}

// Factory: create service instance from integration config
export async function createSyncService(
  integrationId: string,
): Promise<InthemarketSyncService> {
  const integration = await db.query.channelIntegrations.findFirst({
    where: eq(channelIntegrations.id, integrationId),
  })

  if (!integration) throw new Error(`Integration ${integrationId} not found`)
  if (!integration.credentialsEncrypted)
    throw new Error('No credentials configured')

  const credentialsJson = await decrypt(integration.credentialsEncrypted)
  const credentials: InthemarketCredentials = JSON.parse(credentialsJson)

  return new InthemarketSyncService(
    integrationId,
    integration.userId,
    credentials,
  )
}
