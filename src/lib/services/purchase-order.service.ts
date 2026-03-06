import {
  getPurchaseOrdersByUserId,
  getPurchaseOrderById,
  createPurchaseOrder,
  updatePurchaseOrder,
  createPurchaseOrderItems,
  linkOrdersToPurchaseOrder,
  getPendingOrdersInRange,
  updateOrdersStatus,
  countSentEmailsInMonth,
  getUserById,
  type PurchaseOrderWithRelations,
} from '@/lib/db/queries/purchase-orders'
import { generatePurchaseOrderExcel } from '@/lib/excel/purchase-order.excel'
import { sendPurchaseOrderEmail } from '@/lib/email/resend'

export interface GenerateOptions {
  startDate: Date
  endDate: Date
  supplierIds?: string[]
}

export interface UpdateItemData {
  id: string
  quantity?: number
  unitPrice?: number
}

// @MX:ANCHOR: 발주서 서비스 클래스 - 핵심 비즈니스 로직
// @MX:REASON: API 라우트에서 직접 호출되는 서비스 레이어
export class PurchaseOrderService {
  // pending 주문을 공급업체별로 집계하여 발주서 생성
  async generateFromOrders(
    userId: string,
    options: GenerateOptions,
  ): Promise<PurchaseOrderWithRelations[]> {
    const { startDate, endDate, supplierIds } = options

    const pendingOrders = await getPendingOrdersInRange(userId, startDate, endDate, supplierIds)

    if (pendingOrders.length === 0) return []

    // 공급업체별로 그룹화
    const supplierMap = new Map<
      string,
      {
        items: Map<string, { productName: string; quantity: number; unitPrice: number | null }>
        orderIds: string[]
      }
    >()

    for (const order of pendingOrders) {
      for (const item of order.items) {
        const sid = item.supplierId ?? '__unknown__'
        if (!supplierMap.has(sid)) {
          supplierMap.set(sid, { items: new Map(), orderIds: [] })
        }
        const group = supplierMap.get(sid)!

        // 같은 상품 수량 합산 (productId 기준, 없으면 productName 기준)
        const key = item.productId ?? item.productName
        const existing = group.items.get(key)
        const unitPrice = item.unitPrice ? parseFloat(item.unitPrice) : null

        if (existing) {
          existing.quantity += item.quantity
        } else {
          group.items.set(key, {
            productName: item.productName,
            quantity: item.quantity,
            unitPrice,
          })
        }

        if (!group.orderIds.includes(order.id)) {
          group.orderIds.push(order.id)
        }
      }
    }

    const createdOrders: PurchaseOrderWithRelations[] = []

    for (const [sid, group] of supplierMap.entries()) {
      const supplierId = sid === '__unknown__' ? '' : sid
      const itemsArray = Array.from(group.items.values())

      // 합계 계산
      const totalAmount = itemsArray.reduce((sum, item) => {
        const subtotal = item.unitPrice ? item.quantity * item.unitPrice : 0
        return sum + subtotal
      }, 0)

      const po = await createPurchaseOrder({
        userId,
        supplierId,
        totalAmount,
      })

      const itemInputs = itemsArray.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice ?? undefined,
        subtotal: item.unitPrice ? item.quantity * item.unitPrice : undefined,
      }))

      await createPurchaseOrderItems(po.id, itemInputs)
      await linkOrdersToPurchaseOrder(po.id, group.orderIds)

      // 생성된 발주서 조회하여 반환
      const fullPo = await getPurchaseOrderById(userId, po.id)
      if (fullPo) createdOrders.push(fullPo)
    }

    return createdOrders
  }

  // 발주서 이메일 발송
  async sendEmail(userId: string, purchaseOrderId: string): Promise<void> {
    // 무료 플랜 제한 체크 (월 10건)
    const sentCount = await countSentEmailsInMonth(userId)
    if (sentCount >= 10) {
      throw new Error('Email send limit exceeded')
    }

    const po = await getPurchaseOrderById(userId, purchaseOrderId)
    if (!po) {
      throw new Error('Purchase order not found')
    }

    if (!po.supplier?.email) {
      throw new Error('Supplier email not configured')
    }

    // 사용자 정보 조회
    const user = await getUserById(userId)
    const senderName = user?.name ?? '발주자'

    // Excel 생성
    const excelBuffer = generatePurchaseOrderExcel({
      supplierName: po.supplier.name,
      createdAt: po.createdAt,
      items: po.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice ? parseFloat(item.unitPrice) : 0,
        subtotal: item.subtotal ? parseFloat(item.subtotal) : 0,
      })),
      totalAmount: po.totalAmount ? parseFloat(po.totalAmount) : 0,
    })

    // 이메일 발송
    const dateStr = new Date().toLocaleDateString('ko-KR').replace(/\./g, '-').trim()
    await sendPurchaseOrderEmail({
      to: po.supplier.email,
      supplierName: po.supplier.name,
      date: dateStr,
      senderName,
      excelBuffer,
    })

    // 상태 업데이트
    await updatePurchaseOrder(purchaseOrderId, {
      status: 'sent',
      sentAt: new Date(),
      sentToEmail: po.supplier.email,
    })

    // 연결된 주문 상태 ordered로 변경
    const linkedOrderIds = (po.linkedOrders ?? []).map((lo) => lo.orderId)
    if (linkedOrderIds.length > 0) {
      await updateOrdersStatus(linkedOrderIds, 'ordered')
    }
  }

  // 발주서 목록 조회
  async list(userId: string): Promise<PurchaseOrderWithRelations[]> {
    return getPurchaseOrdersByUserId(userId)
  }

  // 특정 발주서 조회
  async findById(userId: string, id: string): Promise<PurchaseOrderWithRelations | null> {
    return getPurchaseOrderById(userId, id)
  }
}
