import { eq, and, gte, lte, inArray, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  purchaseOrders,
  purchaseOrderItems,
  purchaseOrderOrders,
  orders,
  orderItems,
  products,
  suppliers,
  users,
} from '@/lib/db/schema'
import type { PurchaseOrder, PurchaseOrderItem } from '@/lib/db/schema'

export type { PurchaseOrder, PurchaseOrderItem }

export interface PendingOrderItem {
  productId: string | null
  productName: string
  supplierId: string | null
  quantity: number
  unitPrice: string | null
}

export interface PendingOrder {
  id: string
  userId: string
  items: PendingOrderItem[]
}

export interface PurchaseOrderWithRelations {
  id: string
  userId: string
  supplierId: string | null
  status: string
  totalAmount: string | null
  sentAt: Date | null
  sentToEmail: string | null
  note: string | null
  createdAt: Date
  updatedAt: Date
  supplier: typeof suppliers.$inferSelect | null
  items: PurchaseOrderItem[]
  linkedOrders?: { orderId: string }[]
}

export interface CreatePurchaseOrderInput {
  userId: string
  supplierId: string
  totalAmount: number
  note?: string
}

export interface CreatePurchaseOrderItemInput {
  productId?: string | null
  productName: string
  quantity: number
  unitPrice?: number
  subtotal?: number
}

export interface UpdatePurchaseOrderInput {
  status?: string
  sentAt?: Date
  sentToEmail?: string
  totalAmount?: number
  note?: string
}

// 사용자 ID로 발주서 목록 조회
export async function getPurchaseOrdersByUserId(
  userId: string,
): Promise<PurchaseOrderWithRelations[]> {
  const rows = await db
    .select({
      po: purchaseOrders,
      supplier: suppliers,
    })
    .from(purchaseOrders)
    .leftJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .where(eq(purchaseOrders.userId, userId))
    .orderBy(desc(purchaseOrders.createdAt))

  if (rows.length === 0) return []

  // 아이템 조회
  const poIds = rows.map((r) => r.po.id)
  const itemRows = await db
    .select()
    .from(purchaseOrderItems)
    .where(inArray(purchaseOrderItems.purchaseOrderId, poIds))

  return rows.map((r) => ({
    ...r.po,
    supplier: r.supplier,
    items: itemRows.filter((item) => item.purchaseOrderId === r.po.id),
  }))
}

// 특정 발주서 조회
export async function getPurchaseOrderById(
  userId: string,
  id: string,
): Promise<PurchaseOrderWithRelations | null> {
  const rows = await db
    .select({
      po: purchaseOrders,
      supplier: suppliers,
    })
    .from(purchaseOrders)
    .leftJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .where(and(eq(purchaseOrders.id, id), eq(purchaseOrders.userId, userId)))

  if (rows.length === 0) return null

  const [{ po, supplier }] = rows

  const [itemRows, linkedOrderRows] = await Promise.all([
    db
      .select()
      .from(purchaseOrderItems)
      .where(eq(purchaseOrderItems.purchaseOrderId, id)),
    db
      .select({ orderId: purchaseOrderOrders.orderId })
      .from(purchaseOrderOrders)
      .where(eq(purchaseOrderOrders.purchaseOrderId, id)),
  ])

  return {
    ...po,
    supplier,
    items: itemRows,
    linkedOrders: linkedOrderRows,
  }
}

// 발주서 생성
export async function createPurchaseOrder(
  input: CreatePurchaseOrderInput,
): Promise<PurchaseOrder> {
  const [result] = await db
    .insert(purchaseOrders)
    .values({
      userId: input.userId,
      supplierId: input.supplierId,
      totalAmount: String(input.totalAmount),
      note: input.note,
    })
    .returning()
  return result
}

// 발주서 수정
export async function updatePurchaseOrder(
  id: string,
  input: UpdatePurchaseOrderInput,
): Promise<PurchaseOrder> {
  const updateData: Record<string, unknown> = {
    updatedAt: new Date(),
  }
  if (input.status !== undefined) updateData.status = input.status
  if (input.sentAt !== undefined) updateData.sentAt = input.sentAt
  if (input.sentToEmail !== undefined) updateData.sentToEmail = input.sentToEmail
  if (input.totalAmount !== undefined) updateData.totalAmount = String(input.totalAmount)
  if (input.note !== undefined) updateData.note = input.note

  const [result] = await db
    .update(purchaseOrders)
    .set(updateData)
    .where(eq(purchaseOrders.id, id))
    .returning()
  return result
}

// 발주서 아이템 생성
export async function createPurchaseOrderItems(
  purchaseOrderId: string,
  items: CreatePurchaseOrderItemInput[],
): Promise<PurchaseOrderItem[]> {
  if (items.length === 0) return []

  const result = await db
    .insert(purchaseOrderItems)
    .values(
      items.map((item) => ({
        purchaseOrderId,
        productId: item.productId ?? null,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice !== undefined ? String(item.unitPrice) : null,
        subtotal: item.subtotal !== undefined ? String(item.subtotal) : null,
      })),
    )
    .returning()
  return result
}

// 발주서 아이템 수정
export async function updatePurchaseOrderItem(
  itemId: string,
  input: { quantity?: number; unitPrice?: number },
): Promise<PurchaseOrderItem> {
  const updateData: Record<string, unknown> = {}
  if (input.quantity !== undefined) updateData.quantity = input.quantity
  if (input.unitPrice !== undefined) updateData.unitPrice = String(input.unitPrice)
  if (input.quantity !== undefined && input.unitPrice !== undefined) {
    updateData.subtotal = String(input.quantity * input.unitPrice)
  }

  const [result] = await db
    .update(purchaseOrderItems)
    .set(updateData)
    .where(eq(purchaseOrderItems.id, itemId))
    .returning()
  return result
}

// 발주서 아이템 삭제
export async function deletePurchaseOrderItem(itemId: string): Promise<void> {
  await db
    .delete(purchaseOrderItems)
    .where(eq(purchaseOrderItems.id, itemId))
}

// 주문을 발주서에 연결
export async function linkOrdersToPurchaseOrder(
  purchaseOrderId: string,
  orderIds: string[],
): Promise<void> {
  if (orderIds.length === 0) return
  await db.insert(purchaseOrderOrders).values(
    orderIds.map((orderId) => ({ purchaseOrderId, orderId })),
  )
}

// 날짜 범위 내 pending 주문 + 아이템 + 상품(supplier 포함) 조회
export async function getPendingOrdersInRange(
  userId: string,
  startDate: Date,
  endDate: Date,
  supplierIds?: string[],
): Promise<PendingOrder[]> {
  const conditions = [
    eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`),
    eq(orders.status, 'pending'),
    gte(orders.orderedAt, startDate),
    lte(orders.orderedAt, endDate),
  ]

  const orderRows = await db
    .select()
    .from(orders)
    .where(and(...conditions))

  if (orderRows.length === 0) return []

  const orderIds = orderRows.map((o) => o.id)

  // 아이템 + 상품 + 공급업체 조인
  const itemRows = await db
    .select({
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      productName: orderItems.channelProductName,
      quantity: orderItems.quantity,
      unitPrice: orderItems.unitPrice,
      supplierId: products.supplierId,
    })
    .from(orderItems)
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(inArray(orderItems.orderId, orderIds))

  // supplierIds 필터링
  const filteredItems = supplierIds
    ? itemRows.filter((item) => item.supplierId && supplierIds.includes(item.supplierId))
    : itemRows

  return orderRows.map((order) => ({
    id: order.id,
    userId: order.userId,
    items: filteredItems
      .filter((item) => item.orderId === order.id)
      .map((item) => ({
        productId: item.productId,
        productName: item.productName ?? '(미분류 상품)',
        supplierId: item.supplierId ?? null,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
  }))
}

// 주문 상태 일괄 변경
export async function updateOrdersStatus(
  orderIds: string[],
  status: string,
): Promise<void> {
  if (orderIds.length === 0) return
  await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(inArray(orders.id, orderIds))
}

// 해당 월 이메일 발송 건수 조회
export async function countSentEmailsInMonth(userId: string): Promise<number> {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const result = await db
    .select()
    .from(purchaseOrders)
    .where(
      and(
        eq(purchaseOrders.userId, userId),
        eq(purchaseOrders.status, 'sent'),
        gte(purchaseOrders.sentAt, startOfMonth),
      ),
    )

  return result.length
}

// 사용자 정보 조회 (이름 포함)
export async function getUserById(userId: string) {
  const [user] = await db
    .select({ name: users.name, email: users.email })
    .from(users)
    .where(eq(users.id, userId))
  return user
}
