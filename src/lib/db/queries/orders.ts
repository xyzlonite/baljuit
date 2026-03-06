import { eq, and, count, gte, lte, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { orders, orderItems } from '@/lib/db/schema'

export type Order = typeof orders.$inferSelect
export type OrderItem = typeof orderItems.$inferSelect
export type NewOrder = typeof orders.$inferInsert

export interface OrderFilters {
  page: number
  limit: number
  channel?: string
  status?: string
  startDate?: Date
  endDate?: Date
}

// 사용자 ID로 주문 목록 조회 (페이지네이션 + 필터)
export async function getOrdersByUserId(
  userId: string,
  filters: OrderFilters,
): Promise<{ items: Order[]; total: number }> {
  const { page, limit, channel, status, startDate, endDate } = filters
  const offset = (page - 1) * limit

  // 조건 목록 구성
  const conditions = [eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`)]

  if (channel) {
    conditions.push(eq(orders.channel, channel))
  }
  if (status) {
    conditions.push(eq(orders.status, status))
  }
  if (startDate) {
    conditions.push(gte(orders.orderedAt, startDate))
  }
  if (endDate) {
    conditions.push(lte(orders.orderedAt, endDate))
  }

  const whereClause = and(...conditions)

  const [items, totalResult] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(orders).where(whereClause),
  ])

  return {
    items,
    total: totalResult[0]?.count ?? 0,
  }
}

// ID로 주문 단건 조회
export async function getOrderById(id: string): Promise<Order | null> {
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
  return result[0] ?? null
}

// 주문 생성
export async function createOrder(data: {
  userId: string
  channel: string
  channelOrderId?: string | null
  status?: string
  buyerName?: string | null
  buyerPhone?: string | null
  buyerAddress?: string | null
  totalAmount?: string | null
  orderedAt?: Date | null
}): Promise<Order> {
  // 기존 스키마의 channelOrderId는 NOT NULL unique - manual 주문은 UUID 생성
  const channelOrderId = data.channelOrderId || `manual-${crypto.randomUUID()}`

  const result = await db
    .insert(orders)
    .values({
      userId: data.userId as unknown as `${string}-${string}-${string}-${string}-${string}`,
      channel: data.channel,
      channelOrderId,
      status: data.status ?? 'pending',
      buyerName: data.buyerName ?? null,
      buyerPhone: data.buyerPhone ?? null,
      receiverAddress: data.buyerAddress ?? null,
      totalAmount: data.totalAmount ?? null,
      orderedAt: data.orderedAt ?? new Date(),
    })
    .returning()
  return result[0]
}

// 주문 아이템 생성
export async function createOrderItems(
  items: {
    orderId: string
    productId?: string | null
    productName: string
    quantity: number
    unitPrice?: number | null
    supplyPrice?: number | null
  }[],
): Promise<OrderItem[]> {
  if (items.length === 0) return []

  const result = await db
    .insert(orderItems)
    .values(
      items.map((item) => ({
        orderId: item.orderId,
        productId: item.productId ?? null,
        channelProductName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice ? String(item.unitPrice) : null,
        totalPrice: item.unitPrice ? String(item.unitPrice * item.quantity) : null,
      })),
    )
    .returning()
  return result
}

// 주문 업데이트
export async function updateOrder(
  id: string,
  data: Partial<{
    status: string
    buyerName: string | null
    buyerPhone: string | null
    buyerAddress: string | null
    totalAmount: string | null
  }>,
): Promise<Order> {
  const updateData: Record<string, unknown> = { updatedAt: new Date() }

  if (data.status !== undefined) updateData.status = data.status
  if (data.buyerName !== undefined) updateData.buyerName = data.buyerName
  if (data.buyerPhone !== undefined) updateData.buyerPhone = data.buyerPhone
  if (data.buyerAddress !== undefined) updateData.receiverAddress = data.buyerAddress
  if (data.totalAmount !== undefined) updateData.totalAmount = data.totalAmount

  const result = await db
    .update(orders)
    .set(updateData)
    .where(eq(orders.id, id))
    .returning()
  return result[0]
}

// 주문 삭제
export async function deleteOrder(id: string): Promise<void> {
  await db.delete(orders).where(eq(orders.id, id))
}

// 특정 월의 주문 수 조회 (무료 플랜 한도 확인용)
export async function countOrdersByUserIdInMonth(
  userId: string,
  year: number,
  month: number,
): Promise<number> {
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 1)

  const result = await db
    .select({ count: count() })
    .from(orders)
    .where(
      and(
        eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`),
        gte(orders.createdAt, startDate),
        lte(orders.createdAt, endDate),
      ),
    )
  return result[0]?.count ?? 0
}
