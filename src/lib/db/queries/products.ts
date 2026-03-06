import { eq, count } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'

export type Product = typeof products.$inferSelect

// 공급업체 ID로 연결된 상품 수 조회 (삭제 가능 여부 확인용)
export async function countProductsBySupplierId(supplierId: string): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(products)
    .where(eq(products.supplierId, supplierId))
  return result[0]?.count ?? 0
}

// 사용자 ID로 상품 목록 조회
export async function getProductsByUserId(userId: string): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.userId, userId))
    .orderBy(products.createdAt)
}
