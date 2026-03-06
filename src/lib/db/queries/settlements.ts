import { eq, and, gte, lte, sum, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  orders,
  orderItems,
  purchaseOrders,
  purchaseOrderItems,
  products,
  suppliers,
} from '@/lib/db/schema'

// @MX:ANCHOR: 월별 정산 쿼리 - 매입/매출/공급업체/상품별 집계
// @MX:REASON: SettlementService에서 직접 호출하는 데이터 레이어
export interface RawSettlementData {
  totalPurchase: number
  totalSales: number
  bySupplier: { supplierName: string; amount: number }[]
  byProduct: {
    productName: string
    sku: string
    revenue: number
    cost: number
    supplyPrice: number
  }[]
}

export async function getMonthlySettlement(
  userId: string,
  year: number,
  month: number,
): Promise<RawSettlementData> {
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 1)

  // 총 매입액: purchase_order_items joined to purchase_orders
  const purchaseResult = await db
    .select({ total: sum(purchaseOrderItems.subtotal) })
    .from(purchaseOrderItems)
    .innerJoin(purchaseOrders, eq(purchaseOrderItems.purchaseOrderId, purchaseOrders.id))
    .where(
      and(
        eq(purchaseOrders.userId, userId),
        gte(purchaseOrders.createdAt, startDate),
        lte(purchaseOrders.createdAt, endDate),
      ),
    )

  // 총 매출액: order_items joined to orders
  const salesResult = await db
    .select({ total: sum(sql`${orderItems.unitPrice} * ${orderItems.quantity}`) })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(
      and(
        eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`),
        gte(orders.orderedAt, startDate),
        lte(orders.orderedAt, endDate),
      ),
    )

  // 공급업체별 매입 집계
  const supplierResult = await db
    .select({
      supplierName: suppliers.name,
      amount: sum(purchaseOrderItems.subtotal),
    })
    .from(purchaseOrderItems)
    .innerJoin(purchaseOrders, eq(purchaseOrderItems.purchaseOrderId, purchaseOrders.id))
    .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .where(
      and(
        eq(purchaseOrders.userId, userId),
        gte(purchaseOrders.createdAt, startDate),
        lte(purchaseOrders.createdAt, endDate),
      ),
    )
    .groupBy(suppliers.name)

  // 상품별 매출/매입 집계
  const productResult = await db
    .select({
      productName: products.name,
      sku: products.sku,
      revenue: sum(sql`${orderItems.unitPrice} * ${orderItems.quantity}`),
      cost: sum(sql`${products.costPrice} * ${orderItems.quantity}`),
      supplyPrice: products.costPrice,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(
      and(
        eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`),
        gte(orders.orderedAt, startDate),
        lte(orders.orderedAt, endDate),
      ),
    )
    .groupBy(products.id, products.name, products.sku, products.costPrice)

  return {
    totalPurchase: Number(purchaseResult[0]?.total ?? 0),
    totalSales: Number(salesResult[0]?.total ?? 0),
    bySupplier: supplierResult.map((row) => ({
      supplierName: row.supplierName,
      amount: Number(row.amount ?? 0),
    })),
    byProduct: productResult.map((row) => ({
      productName: row.productName,
      sku: row.sku,
      revenue: Number(row.revenue ?? 0),
      cost: Number(row.cost ?? 0),
      supplyPrice: Number(row.supplyPrice ?? 0),
    })),
  }
}
