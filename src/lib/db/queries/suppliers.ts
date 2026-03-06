import { eq, and, count } from 'drizzle-orm'
import { db } from '@/lib/db'
import { suppliers } from '@/lib/db/schema'
import type { SupplierInput } from '@/lib/validators/supplier.schema'

// 스키마에서 타입 재export (supplier.service.ts 등에서 사용)
export type Supplier = typeof suppliers.$inferSelect
export type NewSupplier = typeof suppliers.$inferInsert

// 사용자 ID로 공급업체 목록 조회
export async function getSuppliersByUserId(userId: string): Promise<Supplier[]> {
  return db
    .select()
    .from(suppliers)
    .where(eq(suppliers.userId, userId))
    .orderBy(suppliers.createdAt)
}

// ID로 공급업체 단건 조회
export async function getSupplierById(id: string): Promise<Supplier | null> {
  const result = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1)
  return result[0] ?? null
}

// 사용자 ID와 이름으로 공급업체 조회 (중복 확인용)
export async function getSupplierByUserIdAndName(
  userId: string,
  name: string,
): Promise<Supplier | null> {
  const result = await db
    .select()
    .from(suppliers)
    .where(and(eq(suppliers.userId, userId), eq(suppliers.name, name)))
    .limit(1)
  return result[0] ?? null
}

// 사용자의 공급업체 수 조회 (플랜 제한 확인용)
export async function countSuppliersByUserId(userId: string): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(suppliers)
    .where(eq(suppliers.userId, userId))
  return result[0]?.count ?? 0
}

// 공급업체 생성
export async function createSupplier(data: {
  userId: string
  name: string
  contactName?: string | null
  email?: string | null
  phone?: string | null
  memo?: string | null
}): Promise<Supplier> {
  const result = await db.insert(suppliers).values(data).returning()
  return result[0]
}

// 공급업체 업데이트
export async function updateSupplier(
  id: string,
  data: Partial<SupplierInput>,
): Promise<Supplier> {
  const result = await db
    .update(suppliers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(suppliers.id, id))
    .returning()
  return result[0]
}

// 공급업체 삭제
export async function deleteSupplier(id: string): Promise<void> {
  await db.delete(suppliers).where(eq(suppliers.id, id))
}
