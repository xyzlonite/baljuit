import { describe, it, expect, vi, beforeEach } from 'vitest'

// DB 모듈 mock
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  },
}))

// 발주서 쿼리 mock
vi.mock('@/lib/db/queries/purchase-orders', () => ({
  getPurchaseOrdersByUserId: vi.fn(),
  getPurchaseOrderById: vi.fn(),
  createPurchaseOrder: vi.fn(),
  updatePurchaseOrder: vi.fn(),
  createPurchaseOrderItems: vi.fn(),
  updatePurchaseOrderItem: vi.fn(),
  deletePurchaseOrderItem: vi.fn(),
  linkOrdersToPurchaseOrder: vi.fn(),
  getPendingOrdersInRange: vi.fn(),
  updateOrdersStatus: vi.fn(),
  countSentEmailsInMonth: vi.fn(),
  getUserById: vi.fn(),
}))

// 이메일 모듈 mock
vi.mock('@/lib/email/resend', () => ({
  sendPurchaseOrderEmail: vi.fn().mockResolvedValue(undefined),
}))

// Excel 모듈 mock
vi.mock('@/lib/excel/purchase-order.excel', () => ({
  generatePurchaseOrderExcel: vi.fn().mockReturnValue(Buffer.from('mock-excel')),
}))

import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import * as purchaseOrderQueries from '@/lib/db/queries/purchase-orders'
import * as emailModule from '@/lib/email/resend'

const mockGetPurchaseOrdersByUserId = vi.mocked(purchaseOrderQueries.getPurchaseOrdersByUserId)
const mockGetPurchaseOrderById = vi.mocked(purchaseOrderQueries.getPurchaseOrderById)
const mockCreatePurchaseOrder = vi.mocked(purchaseOrderQueries.createPurchaseOrder)
const mockUpdatePurchaseOrder = vi.mocked(purchaseOrderQueries.updatePurchaseOrder)
const mockCreatePurchaseOrderItems = vi.mocked(purchaseOrderQueries.createPurchaseOrderItems)
const mockLinkOrdersToPurchaseOrder = vi.mocked(purchaseOrderQueries.linkOrdersToPurchaseOrder)
const mockGetPendingOrdersInRange = vi.mocked(purchaseOrderQueries.getPendingOrdersInRange)
const mockUpdateOrdersStatus = vi.mocked(purchaseOrderQueries.updateOrdersStatus)
const mockCountSentEmailsInMonth = vi.mocked(purchaseOrderQueries.countSentEmailsInMonth)
const mockGetUserById = vi.mocked(purchaseOrderQueries.getUserById)
const _mockSendPurchaseOrderEmail = vi.mocked(emailModule.sendPurchaseOrderEmail)

// 테스트 픽스처
const mockUserId = 'user-1'
const mockSupplierId = 'supplier-1'
const mockPurchaseOrderId = 'po-1'

const mockSupplier = {
  id: mockSupplierId,
  userId: mockUserId,
  name: '테스트 공급업체',
  email: 'supplier@test.com',
  contactName: '홍길동',
  phone: '010-1234-5678',
  memo: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

const mockPurchaseOrder = {
  id: mockPurchaseOrderId,
  userId: mockUserId,
  supplierId: mockSupplierId,
  status: 'draft',
  totalAmount: '150000.00',
  sentAt: null,
  sentToEmail: null,
  note: null,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
  supplier: null,
  items: [],
}

const mockPurchaseOrderWithSupplier = {
  ...mockPurchaseOrder,
  supplier: mockSupplier,
  items: [
    {
      id: 'item-1',
      purchaseOrderId: mockPurchaseOrderId,
      productId: 'product-1',
      productName: '상품A',
      quantity: 10,
      unitPrice: '5000.00',
      subtotal: '50000.00',
      createdAt: new Date('2024-01-15'),
    },
  ],
}

const mockPendingOrder = {
  id: 'order-1',
  userId: mockUserId,
  channel: 'manual',
  channelOrderId: 'ch-1',
  status: 'pending',
  orderedAt: new Date('2024-01-15'),
  buyerName: null,
  buyerPhone: null,
  receiverName: null,
  receiverPhone: null,
  receiverAddress: null,
  deliveryMemo: null,
  totalAmount: null,
  rawData: null,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
  items: [
    {
      productId: 'product-1',
      productName: '상품A',
      supplierId: mockSupplierId,
      quantity: 5,
      unitPrice: '5000.00',
    },
    {
      productId: 'product-1',
      productName: '상품A',
      supplierId: mockSupplierId,
      quantity: 5,
      unitPrice: '5000.00',
    },
  ],
}

describe('PurchaseOrderService', () => {
  let service: PurchaseOrderService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new PurchaseOrderService()
  })

  describe('generateFromOrders', () => {
    it('pending 주문을 공급업체별로 집계해야 한다', async () => {
      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      mockGetPendingOrdersInRange.mockResolvedValue([mockPendingOrder])
      mockCreatePurchaseOrder.mockResolvedValue(mockPurchaseOrder)
      mockCreatePurchaseOrderItems.mockResolvedValue([])
      mockLinkOrdersToPurchaseOrder.mockResolvedValue(undefined)
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)

      const result = await service.generateFromOrders(mockUserId, { startDate, endDate })

      expect(mockGetPendingOrdersInRange).toHaveBeenCalledWith(mockUserId, startDate, endDate, undefined)
      expect(mockCreatePurchaseOrder).toHaveBeenCalledTimes(1)
      expect(result).toHaveLength(1)
    })

    it('같은 상품의 수량을 합산해야 한다', async () => {
      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      // 같은 상품이 두 번 있는 주문
      mockGetPendingOrdersInRange.mockResolvedValue([mockPendingOrder])
      mockCreatePurchaseOrder.mockResolvedValue(mockPurchaseOrder)

      let capturedItems: unknown[] = []
      mockCreatePurchaseOrderItems.mockImplementation(async (poId, items) => {
        capturedItems = items
        return []
      })
      mockLinkOrdersToPurchaseOrder.mockResolvedValue(undefined)
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)

      await service.generateFromOrders(mockUserId, { startDate, endDate })

      // 같은 상품A 두 아이템이 하나로 합산되어야 함 (5 + 5 = 10)
      const itemA = capturedItems.find((item: unknown) => (item as { productName: string }).productName === '상품A')
      expect(itemA).toBeDefined()
      expect((itemA as { quantity: number }).quantity).toBe(10)
    })

    it('소계와 합계를 정확히 계산해야 한다', async () => {
      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      mockGetPendingOrdersInRange.mockResolvedValue([mockPendingOrder])
      mockCreatePurchaseOrder.mockResolvedValue(mockPurchaseOrder)

      let capturedItems: unknown[] = []
      mockCreatePurchaseOrderItems.mockImplementation(async (poId, items) => {
        capturedItems = items
        return []
      })
      mockLinkOrdersToPurchaseOrder.mockResolvedValue(undefined)
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)

      await service.generateFromOrders(mockUserId, { startDate, endDate })

      // 상품A: 수량 10, 단가 5000 → 소계 50000
      const itemA = capturedItems.find((item: unknown) => (item as { productName: string }).productName === '상품A')
      expect((itemA as { subtotal: number }).subtotal).toBe(50000)
    })
  })

  describe('sendEmail', () => {
    it('공급업체 이메일이 없으면 오류를 반환해야 한다', async () => {
      const supplierWithoutEmail = { ...mockSupplier, email: null }
      mockGetPurchaseOrderById.mockResolvedValue({
        ...mockPurchaseOrderWithSupplier,
        supplier: supplierWithoutEmail,
      })
      mockCountSentEmailsInMonth.mockResolvedValue(0)

      await expect(
        service.sendEmail(mockUserId, mockPurchaseOrderId)
      ).rejects.toThrow('Supplier email not configured')
    })

    it('발송 후 상태가 sent로 변경되어야 한다', async () => {
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)
      mockCountSentEmailsInMonth.mockResolvedValue(0)
      mockGetUserById.mockResolvedValue({ name: '테스트 유저', email: 'user@test.com' })
      mockUpdatePurchaseOrder.mockResolvedValue({ ...mockPurchaseOrder, status: 'sent' })
      mockUpdateOrdersStatus.mockResolvedValue(undefined)

      await service.sendEmail(mockUserId, mockPurchaseOrderId)

      expect(mockUpdatePurchaseOrder).toHaveBeenCalledWith(
        mockPurchaseOrderId,
        expect.objectContaining({ status: 'sent' })
      )
    })

    it('발송 후 관련 주문 상태가 ordered로 변경되어야 한다', async () => {
      const orderWithRelations = {
        ...mockPurchaseOrderWithSupplier,
        linkedOrders: [{ orderId: 'order-1' }],
      }
      mockGetPurchaseOrderById.mockResolvedValue(orderWithRelations)
      mockCountSentEmailsInMonth.mockResolvedValue(0)
      mockGetUserById.mockResolvedValue({ name: '테스트 유저', email: 'user@test.com' })
      mockUpdatePurchaseOrder.mockResolvedValue({ ...mockPurchaseOrder, status: 'sent' })
      mockUpdateOrdersStatus.mockResolvedValue(undefined)

      await service.sendEmail(mockUserId, mockPurchaseOrderId)

      expect(mockUpdateOrdersStatus).toHaveBeenCalledWith(
        ['order-1'],
        'ordered'
      )
    })

    it('무료 플랜 10건 초과 시 오류를 반환해야 한다', async () => {
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)
      mockCountSentEmailsInMonth.mockResolvedValue(10) // 이미 10건 발송

      await expect(
        service.sendEmail(mockUserId, mockPurchaseOrderId)
      ).rejects.toThrow('Email send limit exceeded')
    })
  })

  describe('list', () => {
    it('사용자의 발주서 목록을 반환해야 한다', async () => {
      mockGetPurchaseOrdersByUserId.mockResolvedValue([mockPurchaseOrder])

      const result = await service.list(mockUserId)

      expect(mockGetPurchaseOrdersByUserId).toHaveBeenCalledWith(mockUserId)
      expect(result).toHaveLength(1)
    })
  })

  describe('findById', () => {
    it('특정 발주서를 반환해야 한다', async () => {
      mockGetPurchaseOrderById.mockResolvedValue(mockPurchaseOrderWithSupplier)

      const result = await service.findById(mockUserId, mockPurchaseOrderId)

      expect(mockGetPurchaseOrderById).toHaveBeenCalledWith(mockUserId, mockPurchaseOrderId)
      expect(result).toEqual(mockPurchaseOrderWithSupplier)
    })
  })
})
