import { count, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { suppliers, products, channelProductMappings, orders } from '@/lib/db/schema'

// 온보딩 체크리스트 상태
export interface OnboardingStatus {
  hasSupplier: boolean
  hasProduct: boolean
  hasChannelMapping: boolean
  hasOrder: boolean
  completedSteps: number
  totalSteps: number
}

// 사용자의 온보딩 완료 여부 확인 (병렬 쿼리)
export async function getOnboardingStatus(userId: string): Promise<OnboardingStatus> {
  const [supplierCount, productCount, mappingCount, orderCount] = await Promise.all([
    db.select({ count: count() }).from(suppliers).where(eq(suppliers.userId, userId)),
    db.select({ count: count() }).from(products).where(eq(products.userId, userId)),
    db
      .select({ count: count() })
      .from(channelProductMappings)
      .innerJoin(products, eq(channelProductMappings.productId, products.id))
      .where(eq(products.userId, userId)),
    db.select({ count: count() }).from(orders).where(eq(orders.userId, userId)),
  ])

  const hasSupplier = (supplierCount[0]?.count ?? 0) > 0
  const hasProduct = (productCount[0]?.count ?? 0) > 0
  const hasChannelMapping = (mappingCount[0]?.count ?? 0) > 0
  const hasOrder = (orderCount[0]?.count ?? 0) > 0

  const steps = [hasSupplier, hasProduct, hasChannelMapping, hasOrder]
  const completedSteps = steps.filter(Boolean).length

  return {
    hasSupplier,
    hasProduct,
    hasChannelMapping,
    hasOrder,
    completedSteps,
    totalSteps: 4,
  }
}
