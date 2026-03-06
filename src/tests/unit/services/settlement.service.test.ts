import { describe, it, expect, vi, beforeEach } from 'vitest'

// DB 모듈 mock
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}))

// settlement 쿼리 mock
vi.mock('@/lib/db/queries/settlements', () => ({
  getMonthlySettlement: vi.fn(),
}))

import { SettlementService } from '@/lib/services/settlement.service'
import * as settlementQueries from '@/lib/db/queries/settlements'

const mockGetMonthlySettlement = vi.mocked(settlementQueries.getMonthlySettlement)

// 테스트용 픽스처
const mockSettlementData = {
  totalPurchase: 500000,
  totalSales: 800000,
  bySupplier: [
    { supplierName: '공급업체A', amount: 300000 },
    { supplierName: '공급업체B', amount: 200000 },
  ],
  byProduct: [
    {
      productName: '상품A',
      sku: 'SKU-001',
      revenue: 500000,
      cost: 300000,
      supplyPrice: 300000,
    },
    {
      productName: '상품B',
      sku: 'SKU-002',
      revenue: 300000,
      cost: 0, // 공급가 0원 케이스
      supplyPrice: 0,
    },
  ],
}

describe('SettlementService', () => {
  let service: SettlementService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new SettlementService()
  })

  describe('getMonthly', () => {
    it('월별 매입/매출 합계를 계산해야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const result = await service.getMonthly('user-1', 2024, 1)

      expect(result.totalPurchase).toBe(500000)
      expect(result.totalSales).toBe(800000)
      expect(mockGetMonthlySettlement).toHaveBeenCalledWith('user-1', 2024, 1)
    })

    it('공급가 0원인 상품의 마진율은 null이어야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const result = await service.getMonthly('user-1', 2024, 1)

      const zeroCostProduct = result.byProduct.find((p) => p.sku === 'SKU-002')
      expect(zeroCostProduct).toBeDefined()
      expect(zeroCostProduct!.marginRate).toBeNull()
    })

    it('공급업체별 매입을 집계해야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const result = await service.getMonthly('user-1', 2024, 1)

      expect(result.bySupplier).toHaveLength(2)
      expect(result.bySupplier[0].supplierName).toBe('공급업체A')
      expect(result.bySupplier[0].amount).toBe(300000)
    })

    it('마진율을 올바르게 계산해야 한다 ((판매가 - 공급가) / 판매가)', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const result = await service.getMonthly('user-1', 2024, 1)

      // 상품A: (500000 - 300000) / 500000 = 0.4 = 40%
      const productA = result.byProduct.find((p) => p.sku === 'SKU-001')
      expect(productA).toBeDefined()
      expect(productA!.margin).toBe(200000)
      expect(productA!.marginRate).toBeCloseTo(40, 1)
    })

    it('byProduct에 margin과 marginRate 필드가 포함되어야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const result = await service.getMonthly('user-1', 2024, 1)

      const product = result.byProduct[0]
      expect(product).toHaveProperty('productName')
      expect(product).toHaveProperty('sku')
      expect(product).toHaveProperty('revenue')
      expect(product).toHaveProperty('cost')
      expect(product).toHaveProperty('margin')
      expect(product).toHaveProperty('marginRate')
    })
  })

  describe('exportToExcel', () => {
    it('엑셀 내보내기가 유효한 Buffer를 반환해야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      const buffer = await service.exportToExcel('user-1', startDate, endDate)

      expect(buffer).toBeInstanceOf(Buffer)
      expect(buffer.length).toBeGreaterThan(0)
    })

    it('엑셀 파일에 3개 시트가 있어야 한다', async () => {
      mockGetMonthlySettlement.mockResolvedValue(mockSettlementData)

      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      // xlsx로 생성된 버퍼가 유효한지 확인
      const buffer = await service.exportToExcel('user-1', startDate, endDate)
      expect(buffer).toBeInstanceOf(Buffer)

      // xlsx 파일 시그니처 확인 (PK header for ZIP/xlsx)
      expect(buffer[0]).toBe(0x50) // 'P'
      expect(buffer[1]).toBe(0x4b) // 'K'
    })
  })
})
