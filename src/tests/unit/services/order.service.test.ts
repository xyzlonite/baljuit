import { describe, it, expect, vi, beforeEach } from 'vitest'

// db 모듈 mock - 실제 DB 연결 없이 단위 테스트
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  },
}))

vi.mock('@/lib/db/queries/orders', () => ({
  getOrdersByUserId: vi.fn(),
  getOrderById: vi.fn(),
  createOrder: vi.fn(),
  updateOrder: vi.fn(),
  deleteOrder: vi.fn(),
  countOrdersByUserIdInMonth: vi.fn(),
  createOrderItems: vi.fn(),
}))

import { OrderService } from '@/lib/services/order.service'
import * as orderQueries from '@/lib/db/queries/orders'

// 모킹된 함수들에 대한 타입 캐스팅
const mockGetOrdersByUserId = vi.mocked(orderQueries.getOrdersByUserId)
const mockGetOrderById = vi.mocked(orderQueries.getOrderById)
const mockCreateOrder = vi.mocked(orderQueries.createOrder)
const mockUpdateOrder = vi.mocked(orderQueries.updateOrder)
const mockDeleteOrder = vi.mocked(orderQueries.deleteOrder)
const mockCountOrdersByUserIdInMonth = vi.mocked(orderQueries.countOrdersByUserIdInMonth)
const mockCreateOrderItems = vi.mocked(orderQueries.createOrderItems)

// 테스트용 픽스처
const mockOrder = {
  id: 'order-uuid-1',
  userId: 'user-1',
  channel: 'manual',
  channelOrderId: 'manual-test-001',
  status: 'pending',
  buyerName: '홍길동',
  buyerPhone: '010-1234-5678',
  receiverName: null,
  receiverPhone: null,
  receiverAddress: '서울시 강남구',
  deliveryMemo: null,
  totalAmount: '50000.00',
  orderedAt: new Date('2024-01-15'),
  rawData: null,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
}

const mockOrderItem = {
  id: 'item-uuid-1',
  orderId: 'order-uuid-1',
  productId: 'product-uuid-1',
  sku: null,
  channelProductId: null,
  channelProductName: '테스트 상품',
  quantity: 2,
  unitPrice: '25000.00',
  totalPrice: '50000.00',
  createdAt: new Date('2024-01-15'),
}

describe('OrderService', () => {
  let service: OrderService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new OrderService()
  })

  // ─── create() 테스트 ──────────────────────────────────────────

  describe('create()', () => {
    it('주문을 생성하고 총액을 계산한다', async () => {
      // Arrange
      const userId = 'user-1'
      const createData = {
        channel: 'manual' as const,
        buyerName: '홍길동',
        buyerPhone: '010-1234-5678',
        buyerAddress: '서울시 강남구',
        orderedAt: new Date('2024-01-15'),
        items: [
          {
            productName: '테스트 상품',
            quantity: 2,
            unitPrice: 25000,
            supplyPrice: 20000,
          },
        ],
      }

      mockCountOrdersByUserIdInMonth.mockResolvedValue(0)
      mockCreateOrder.mockResolvedValue(mockOrder)
      mockCreateOrderItems.mockResolvedValue([mockOrderItem])

      // Act
      const result = await service.create(userId, createData)

      // Assert
      expect(result).toBeDefined()
      expect(result.id).toBe('order-uuid-1')
      // totalAmount = 2 * 25000 = 50000
      expect(mockCreateOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          userId,
          channel: 'manual',
          totalAmount: '50000',
        }),
      )
    })

    it('무료 플랜에서 월 100개 초과 시 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-free'
      const createData = {
        channel: 'manual' as const,
        items: [{ productName: '상품', quantity: 1, unitPrice: 1000 }],
      }

      // 이미 100개 존재
      mockCountOrdersByUserIdInMonth.mockResolvedValue(100)

      // Act & Assert
      await expect(service.create(userId, createData, 'free')).rejects.toThrow(
        'Monthly order limit exceeded',
      )
    })

    it('유료 플랜에서는 월 100개 초과해도 생성 가능하다', async () => {
      // Arrange
      const userId = 'user-pro'
      const createData = {
        channel: 'manual' as const,
        items: [{ productName: '상품', quantity: 1, unitPrice: 1000 }],
      }

      mockCountOrdersByUserIdInMonth.mockResolvedValue(150)
      mockCreateOrder.mockResolvedValue({ ...mockOrder, userId })
      mockCreateOrderItems.mockResolvedValue([])

      // Act
      const result = await service.create(userId, createData, 'pro')

      // Assert
      expect(result).toBeDefined()
      expect(mockCreateOrder).toHaveBeenCalled()
    })
  })

  // ─── list() 테스트 ────────────────────────────────────────────

  describe('list()', () => {
    it('필터 없이 페이지네이션된 주문 목록을 반환한다', async () => {
      // Arrange
      const userId = 'user-1'
      const orders = [mockOrder, { ...mockOrder, id: 'order-2' }]

      mockGetOrdersByUserId.mockResolvedValue({ items: orders, total: 2 })

      // Act
      const result = await service.list(userId, { page: 1, limit: 10 })

      // Assert
      expect(result.items).toHaveLength(2)
      expect(result.total).toBe(2)
      expect(mockGetOrdersByUserId).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({ page: 1, limit: 10 }),
      )
    })

    it('채널 필터로 주문을 조회한다', async () => {
      // Arrange
      const userId = 'user-1'
      const filteredOrders = [{ ...mockOrder, channel: 'smartstore' }]

      mockGetOrdersByUserId.mockResolvedValue({ items: filteredOrders, total: 1 })

      // Act
      const result = await service.list(userId, { page: 1, limit: 10, channel: 'smartstore' })

      // Assert
      expect(result.items).toHaveLength(1)
      expect(mockGetOrdersByUserId).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({ channel: 'smartstore' }),
      )
    })

    it('주문이 없으면 빈 배열을 반환한다', async () => {
      // Arrange
      mockGetOrdersByUserId.mockResolvedValue({ items: [], total: 0 })

      // Act
      const result = await service.list('user-empty', { page: 1, limit: 10 })

      // Assert
      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
    })
  })

  // ─── updateStatus() 테스트 ───────────────────────────────────

  describe('updateStatus()', () => {
    it('유효한 상태 전이를 수행한다 (pending → ordered)', async () => {
      // Arrange
      const userId = 'user-1'
      const orderId = 'order-uuid-1'
      const updatedOrder = { ...mockOrder, status: 'ordered' }

      mockGetOrderById.mockResolvedValue(mockOrder) // status: 'pending'
      mockUpdateOrder.mockResolvedValue(updatedOrder)

      // Act
      const result = await service.updateStatus(userId, orderId, 'ordered')

      // Assert
      expect(result.status).toBe('ordered')
      expect(mockUpdateOrder).toHaveBeenCalledWith(
        orderId,
        expect.objectContaining({ status: 'ordered' }),
      )
    })

    it('유효하지 않은 상태 전이 시 에러를 던진다 (pending → shipped)', async () => {
      // Arrange
      const userId = 'user-1'
      const orderId = 'order-uuid-1'

      mockGetOrderById.mockResolvedValue(mockOrder) // status: 'pending'

      // Act & Assert
      await expect(service.updateStatus(userId, orderId, 'shipped')).rejects.toThrow(
        'Invalid status transition',
      )
    })

    it('완료된 주문은 상태를 변경할 수 없다 (completed → any)', async () => {
      // Arrange
      const userId = 'user-1'
      const orderId = 'order-uuid-1'
      const completedOrder = { ...mockOrder, status: 'completed' }

      mockGetOrderById.mockResolvedValue(completedOrder)

      // Act & Assert
      await expect(service.updateStatus(userId, orderId, 'shipped')).rejects.toThrow(
        'Invalid status transition',
      )
      await expect(service.updateStatus(userId, orderId, 'cancelled')).rejects.toThrow(
        'Invalid status transition',
      )
    })

    it('취소는 pending, ordered, shipped 상태에서 가능하다', async () => {
      // Arrange - ordered 상태에서 cancelled로
      const userId = 'user-1'
      const orderId = 'order-uuid-1'
      const orderedOrder = { ...mockOrder, status: 'ordered' }
      const cancelledOrder = { ...mockOrder, status: 'cancelled' }

      mockGetOrderById.mockResolvedValue(orderedOrder)
      mockUpdateOrder.mockResolvedValue(cancelledOrder)

      // Act
      const result = await service.updateStatus(userId, orderId, 'cancelled')

      // Assert
      expect(result.status).toBe('cancelled')
    })

    it('존재하지 않는 주문 상태 변경 시 에러를 던진다', async () => {
      // Arrange
      mockGetOrderById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.updateStatus('user-1', 'non-existent', 'ordered')).rejects.toThrow(
        '주문을 찾을 수 없습니다',
      )
    })

    it('다른 사용자의 주문 상태 변경 시 에러를 던진다', async () => {
      // Arrange
      mockGetOrderById.mockResolvedValue({ ...mockOrder, userId: 'other-user' })

      // Act & Assert
      await expect(service.updateStatus('user-1', 'order-uuid-1', 'ordered')).rejects.toThrow(
        '주문을 찾을 수 없습니다',
      )
    })
  })

  // ─── delete() 테스트 ──────────────────────────────────────────

  describe('delete()', () => {
    it('주문을 삭제한다', async () => {
      // Arrange
      const userId = 'user-1'
      const orderId = 'order-uuid-1'

      mockGetOrderById.mockResolvedValue(mockOrder)
      mockDeleteOrder.mockResolvedValue(undefined)

      // Act
      await service.delete(userId, orderId)

      // Assert
      expect(mockDeleteOrder).toHaveBeenCalledWith(orderId)
    })

    it('존재하지 않는 주문 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetOrderById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.delete('user-1', 'non-existent')).rejects.toThrow(
        '주문을 찾을 수 없습니다',
      )
    })

    it('다른 사용자의 주문 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetOrderById.mockResolvedValue({ ...mockOrder, userId: 'other-user' })

      // Act & Assert
      await expect(service.delete('user-1', 'order-uuid-1')).rejects.toThrow(
        '주문을 찾을 수 없습니다',
      )
    })
  })
})
