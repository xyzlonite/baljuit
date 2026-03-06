import { eq, and, count, ilike, or, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products, channelProductMappings } from '@/lib/db/schema'
import type { NewProduct } from '@/lib/db/schema'

export type Product = typeof products.$inferSelect
export type ChannelProductMapping = typeof channelProductMappings.$inferSelect

// 공급업체 ID로 연결된 상품 수 조회 (삭제 가능 여부 확인용)
export async function countProductsBySupplierId(supplierId: string): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(products)
    .where(eq(products.supplierId, supplierId))
  return result[0]?.count ?? 0
}

// 사용자 ID로 상품 목록 조회 (단순 전체 조회)
export async function getProductsByUserId(userId: string): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.userId, userId))
    .orderBy(products.createdAt)
}

// ID로 상품 단건 조회
export async function getProductById(id: string): Promise<Product | null> {
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1)
  return result[0] ?? null
}

// 사용자 ID와 SKU로 상품 조회 (중복 확인용)
export async function getProductByUserIdAndSku(
  userId: string,
  sku: string,
): Promise<Product | null> {
  const result = await db
    .select()
    .from(products)
    .where(and(eq(products.userId, userId), eq(products.sku, sku)))
    .limit(1)
  return result[0] ?? null
}

// 사용자의 상품 수 조회 (플랜 제한 확인용)
export async function countProductsByUserId(userId: string): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(products)
    .where(eq(products.userId, userId))
  return result[0]?.count ?? 0
}

// 상품 목록 조회 (페이지네이션 + 검색)
export async function listProducts(
  userId: string,
  options: { page: number; limit: number; search?: string },
): Promise<{ items: Product[]; total: number }> {
  const { page, limit, search } = options
  const offset = (page - 1) * limit

  const whereConditions = search
    ? and(
        eq(products.userId, userId),
        or(ilike(products.name, `%${search}%`), ilike(products.sku, `%${search}%`)),
      )
    : eq(products.userId, userId)

  const [items, totalResult] = await Promise.all([
    db
      .select()
      .from(products)
      .where(whereConditions)
      .orderBy(products.createdAt)
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(products).where(whereConditions),
  ])

  return {
    items,
    total: totalResult[0]?.count ?? 0,
  }
}

// 상품 생성
export async function createProduct(data: Omit<NewProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
  const result = await db.insert(products).values(data).returning()
  return result[0]
}

// 상품 업데이트
export async function updateProduct(
  id: string,
  data: Partial<Omit<NewProduct, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>,
): Promise<Product> {
  const result = await db
    .update(products)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning()
  return result[0]
}

// 상품 삭제
export async function deleteProduct(id: string): Promise<void> {
  await db.delete(products).where(eq(products.id, id))
}

// ─── 채널 매핑 쿼리 ────────────────────────────────────────────

// 상품의 채널 매핑 목록 조회
export async function getMappingsByProductId(productId: string): Promise<ChannelProductMapping[]> {
  return db
    .select()
    .from(channelProductMappings)
    .where(eq(channelProductMappings.productId, productId))
    .orderBy(channelProductMappings.createdAt)
}

// 매핑 ID로 단건 조회
export async function getMappingById(id: string): Promise<ChannelProductMapping | null> {
  const result = await db
    .select()
    .from(channelProductMappings)
    .where(eq(channelProductMappings.id, id))
    .limit(1)
  return result[0] ?? null
}

// 채널 매핑 생성
export async function createMapping(data: {
  productId: string
  channel: string
  channelProductName?: string | null
  channelProductId: string
}): Promise<ChannelProductMapping> {
  const result = await db.insert(channelProductMappings).values(data).returning()
  return result[0]
}

// 채널 매핑 삭제
export async function deleteMapping(id: string): Promise<void> {
  await db.delete(channelProductMappings).where(eq(channelProductMappings.id, id))
}
