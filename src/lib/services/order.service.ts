import {
  getOrdersByUserId,
  getOrderById,
  createOrder,
  createOrderItems,
  updateOrder,
  deleteOrder,
  countOrdersByUserIdInMonth,
  type Order,
  type OrderFilters,
} from '@/lib/db/queries/orders'
import type { CreateOrderInput } from '@/lib/validators/order.schema'

// 무료 플랜의 월별 주문 최대 생성 수
const FREE_PLAN_MONTHLY_ORDER_LIMIT = 100

// 유효한 상태 전이 맵
// pending → ordered, cancelled
// ordered → shipped, cancelled
// shipped → completed, cancelled
// completed → (없음)
// cancelled → (없음)
const validTransitions: Record<string, string[]> = {
  pending: ['ordered', 'cancelled'],
  ordered: ['shipped', 'cancelled'],
  shipped: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export interface CreateOrderData {
  channel: string
  channelOrderId?: string | null
  buyerName?: string | null
  buyerPhone?: string | null
  buyerAddress?: string | null
  orderedAt?: Date | null
  items: {
    productId?: string | null
    productName: string
    quantity: number
    unitPrice?: number | null
    supplyPrice?: number | null
  }[]
}

export class OrderService {
  // 주문 생성
  async create(
    userId: string,
    data: CreateOrderData,
    plan: string = 'free',
  ): Promise<Order> {
    // 무료 플랜 월별 한도 확인
    if (plan === 'free') {
      const now = new Date()
      const currentCount = await countOrdersByUserIdInMonth(
        userId,
        now.getFullYear(),
        now.getMonth() + 1,
      )
      if (currentCount >= FREE_PLAN_MONTHLY_ORDER_LIMIT) {
        throw new Error('Monthly order limit exceeded')
      }
    }

    // totalAmount 계산 (unitPrice * quantity 합산)
    const totalAmount = data.items.reduce((sum, item) => {
      const price = item.unitPrice ?? 0
      return sum + price * item.quantity
    }, 0)

    // 주문 생성
    const order = await createOrder({
      userId,
      channel: data.channel,
      channelOrderId: data.channelOrderId,
      buyerName: data.buyerName,
      buyerPhone: data.buyerPhone,
      buyerAddress: data.buyerAddress,
      totalAmount: String(totalAmount),
      orderedAt: data.orderedAt,
    })

    // 주문 아이템 생성
    if (data.items.length > 0) {
      await createOrderItems(
        data.items.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          supplyPrice: item.supplyPrice,
        })),
      )
    }

    return order
  }

  // 주문 목록 조회 (페이지네이션 + 필터)
  async list(
    userId: string,
    filters: OrderFilters,
  ): Promise<{ items: Order[]; total: number }> {
    return getOrdersByUserId(userId, filters)
  }

  // 주문 단건 조회 (소유권 확인 포함)
  async getById(userId: string, orderId: string): Promise<Order> {
    const order = await getOrderById(orderId)
    if (!order || order.userId !== userId) {
      throw new Error('주문을 찾을 수 없습니다')
    }
    return order
  }

  // 주문 상태 변경
  async updateStatus(userId: string, orderId: string, newStatus: string): Promise<Order> {
    const order = await getOrderById(orderId)
    if (!order || order.userId !== userId) {
      throw new Error('주문을 찾을 수 없습니다')
    }

    const currentStatus = order.status
    const allowedTransitions = validTransitions[currentStatus] ?? []

    if (!allowedTransitions.includes(newStatus)) {
      throw new Error('Invalid status transition')
    }

    return updateOrder(orderId, { status: newStatus })
  }

  // 주문 삭제
  async delete(userId: string, orderId: string): Promise<void> {
    const order = await getOrderById(orderId)
    if (!order || order.userId !== userId) {
      throw new Error('주문을 찾을 수 없습니다')
    }

    return deleteOrder(orderId)
  }
}

// 싱글톤 인스턴스 export
export const orderService = new OrderService()
