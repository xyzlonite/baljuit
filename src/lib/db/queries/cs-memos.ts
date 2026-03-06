import { eq, and, desc, gte, lte, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { csMemos } from '@/lib/db/schema'

export type CsMemo = typeof csMemos.$inferSelect
export type NewCsMemo = typeof csMemos.$inferInsert

export interface CsMemoFilters {
  orderId?: string
  tag?: string
  startDate?: Date
  endDate?: Date
}

// CS 메모 생성
export async function createCsMemo(data: {
  userId: string
  orderId: string | null
  content: string
  tags: string[]
}): Promise<CsMemo> {
  const result = await db
    .insert(csMemos)
    .values({
      userId: data.userId,
      orderId: data.orderId ?? null,
      content: data.content,
      tags: data.tags,
    })
    .returning()
  return result[0]
}

// 사용자 ID로 CS 메모 목록 조회 (필터 포함)
export async function getCsMemosByUserId(
  userId: string,
  filters: CsMemoFilters,
): Promise<CsMemo[]> {
  const conditions = [eq(csMemos.userId, userId)]

  if (filters.orderId) {
    conditions.push(eq(csMemos.orderId, filters.orderId))
  }
  if (filters.startDate) {
    conditions.push(gte(csMemos.createdAt, filters.startDate))
  }
  if (filters.endDate) {
    conditions.push(lte(csMemos.createdAt, filters.endDate))
  }
  if (filters.tag) {
    // PostgreSQL 배열에서 태그 검색
    conditions.push(sql`${csMemos.tags} @> ARRAY[${filters.tag}]::text[]`)
  }

  return db
    .select()
    .from(csMemos)
    .where(and(...conditions))
    .orderBy(desc(csMemos.createdAt))
}

// ID로 CS 메모 단건 조회
export async function getCsMemoById(id: string): Promise<CsMemo | null> {
  const result = await db.select().from(csMemos).where(eq(csMemos.id, id)).limit(1)
  return result[0] ?? null
}

// CS 메모 업데이트
export async function updateCsMemo(
  id: string,
  data: { content?: string; tags?: string[] },
): Promise<CsMemo> {
  const updateData: Record<string, unknown> = { updatedAt: new Date() }

  if (data.content !== undefined) updateData.content = data.content
  if (data.tags !== undefined) updateData.tags = data.tags

  const result = await db
    .update(csMemos)
    .set(updateData)
    .where(eq(csMemos.id, id))
    .returning()
  return result[0]
}

// CS 메모 삭제
export async function deleteCsMemo(id: string): Promise<void> {
  await db.delete(csMemos).where(eq(csMemos.id, id))
}
