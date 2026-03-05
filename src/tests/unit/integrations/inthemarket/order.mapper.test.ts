import { describe, it, expect } from 'vitest'
import {
  mapOrder,
  groupOrdersByOrderNo,
} from '@/lib/integrations/inthemarket/mappers/order.mapper'
import type { InthemarketRawOrder } from '@/lib/integrations/inthemarket/types'

const mockOrder: InthemarketRawOrder = {
  orderNo: 'W00001-00001-00001',
  orderDate: '2024-01-15',
  productCode: 'A2541-X2808-W7562',
  productName: '테스트 상품',
  optionName: 'L사이즈',
  quantity: 2,
  price: 15000,
  buyerName: '홍길동',
  buyerPhone: '010-1234-5678',
  receiverName: '홍길순',
  receiverPhone: '010-8765-4321',
  receiverAddress: '서울시 강남구 테헤란로 123',
  deliveryMemo: '문 앞에 놔주세요',
  deliveryStatus: '배송준비',
  trackingNo: '',
  courierName: '',
}

describe('order.mapper', () => {
  describe('mapOrder', () => {
    it('should map raw order to MappedOrder', () => {
      const result = mapOrder(mockOrder)

      expect(result.channel).toBe('inthemarket')
      expect(result.channelOrderId).toBe('W00001-00001-00001')
      expect(result.status).toBe('pending')
      expect(result.buyerName).toBe('홍길동')
      expect(result.items).toHaveLength(1)
      expect(result.items[0]?.quantity).toBe(2)
      expect(result.totalAmount).toBe(30000)
    })

    it('should map 배송중 status to shipped', () => {
      const result = mapOrder({ ...mockOrder, deliveryStatus: '배송중' })
      expect(result.status).toBe('shipped')
    })

    it('should map 배송완료 status to completed', () => {
      const result = mapOrder({ ...mockOrder, deliveryStatus: '배송완료' })
      expect(result.status).toBe('completed')
    })

    it('should default unknown status to pending', () => {
      const result = mapOrder({ ...mockOrder, deliveryStatus: '알수없음' })
      expect(result.status).toBe('pending')
    })

    it('should include option name in product name', () => {
      const result = mapOrder(mockOrder)
      expect(result.items[0]?.channelProductName).toBe('테스트 상품 (L사이즈)')
    })

    it('should not include parentheses when option is empty', () => {
      const result = mapOrder({ ...mockOrder, optionName: '' })
      expect(result.items[0]?.channelProductName).toBe('테스트 상품')
    })
  })

  describe('groupOrdersByOrderNo', () => {
    it('should group multiple items under same order number', () => {
      const raw = [
        {
          ...mockOrder,
          productCode: 'A001',
          productName: '상품1',
          quantity: 1,
          price: 10000,
        },
        {
          ...mockOrder,
          productCode: 'A002',
          productName: '상품2',
          quantity: 2,
          price: 5000,
        },
      ]

      const result = groupOrdersByOrderNo(raw)
      expect(result).toHaveLength(1)
      expect(result[0]?.items).toHaveLength(2)
      expect(result[0]?.totalAmount).toBe(20000)
    })

    it('should create separate orders for different order numbers', () => {
      const raw = [
        { ...mockOrder, orderNo: 'W00001-00001-00001' },
        { ...mockOrder, orderNo: 'W00001-00001-00002' },
      ]

      const result = groupOrdersByOrderNo(raw)
      expect(result).toHaveLength(2)
    })

    it('should handle empty array', () => {
      expect(groupOrdersByOrderNo([])).toHaveLength(0)
    })
  })
})
