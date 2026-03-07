import { describe, it, expect, vi, beforeEach } from 'vitest'

// db 모듈 mock - 실제 DB 연결 없이 단위 테스트
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('@/lib/db/queries/products', () => ({
  getProductsByUserId: vi.fn(),
  getProductById: vi.fn(),
  getProductByUserIdAndSku: vi.fn(),
  countProductsByUserId: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
  listProducts: vi.fn(),
  getMappingsByProductId: vi.fn(),
  createMapping: vi.fn(),
  getMappingById: vi.fn(),
  deleteMapping: vi.fn(),
}))

import { ProductService } from '@/lib/services/product.service'
import * as productQueries from '@/lib/db/queries/products'

// 모킹된 함수들에 대한 타입 캐스팅
const mockGetProductById = vi.mocked(productQueries.getProductById)
const mockGetProductByUserIdAndSku = vi.mocked(productQueries.getProductByUserIdAndSku)
const mockCountProductsByUserId = vi.mocked(productQueries.countProductsByUserId)
const mockCreateProduct = vi.mocked(productQueries.createProduct)
const mockUpdateProduct = vi.mocked(productQueries.updateProduct)
const mockDeleteProduct = vi.mocked(productQueries.deleteProduct)
const mockListProducts = vi.mocked(productQueries.listProducts)
const _mockGetMappingsByProductId = vi.mocked(productQueries.getMappingsByProductId)
const mockCreateMapping = vi.mocked(productQueries.createMapping)
const mockGetMappingById = vi.mocked(productQueries.getMappingById)
const mockDeleteMapping = vi.mocked(productQueries.deleteMapping)

// 테스트용 상품 픽스처
const mockProduct = {
  id: 'product-uuid-1',
  userId: 'user-1',
  sku: 'SKU-001',
  name: '테스트 상품',
  supplierId: null as string | null,
  barcode: null as string | null,
  costPrice: '10000',
  sellPrice: '15000',
  stock: 0,
  unit: '개',
  memo: null as string | null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

// 테스트용 채널 매핑 픽스처
const mockMapping = {
  id: 'mapping-uuid-1',
  productId: 'product-uuid-1',
  channel: 'smartstore',
  channelProductName: '스마트스토어 상품명',
  channelProductId: 'ns-12345',
  channelProductCode: null as string | null,
  channelSellPrice: null as string | null,
  channelStock: null as number | null,
  lastSyncedAt: null as Date | null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

describe('ProductService', () => {
  let service: ProductService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new ProductService()
  })

  // ─── create() 테스트 ──────────────────────────────────────────

  describe('create()', () => {
    it('유효한 데이터로 상품을 생성한다', async () => {
      // Arrange
      const userId = 'user-1'
      const newData = {
        sku: 'SKU-NEW',
        name: '새 상품',
        costPrice: '10000',
        sellPrice: '15000',
      }

      mockCountProductsByUserId.mockResolvedValue(0)
      mockGetProductByUserIdAndSku.mockResolvedValue(null)
      mockCreateProduct.mockResolvedValue({ ...mockProduct, sku: 'SKU-NEW', name: '새 상품' })

      // Act
      const result = await service.create(userId, newData)

      // Assert
      expect(result).toBeDefined()
      expect(result.sku).toBe('SKU-NEW')
      expect(mockCreateProduct).toHaveBeenCalledWith({ userId, ...newData })
    })

    it('동일 사용자의 중복 SKU로 생성 시 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-1'
      const duplicateData = {
        sku: 'SKU-001',
        name: '중복 SKU 상품',
      }

      mockCountProductsByUserId.mockResolvedValue(1)
      mockGetProductByUserIdAndSku.mockResolvedValue(mockProduct) // 중복 존재

      // Act & Assert
      await expect(service.create(userId, duplicateData)).rejects.toThrow('이미 존재하는 SKU입니다')
    })

    it('무료 플랜에서 50개 초과 시 플랜 제한 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-free'
      const newData = {
        sku: 'SKU-051',
        name: '51번째 상품',
      }

      // 이미 50개 존재
      mockCountProductsByUserId.mockResolvedValue(50)

      // Act & Assert
      await expect(service.create(userId, newData, 'free')).rejects.toThrow(
        '플랜 한도를 초과했습니다',
      )
    })

    it('음수 공급가로 생성 시 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-1'
      const invalidData = {
        sku: 'SKU-002',
        name: '가격 오류 상품',
        costPrice: '-1000',
      }

      mockCountProductsByUserId.mockResolvedValue(0)
      mockGetProductByUserIdAndSku.mockResolvedValue(null)

      // Act & Assert
      await expect(service.create(userId, invalidData)).rejects.toThrow(
        '가격은 0 이상이어야 합니다',
      )
    })

    it('음수 판매가로 생성 시 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-1'
      const invalidData = {
        sku: 'SKU-002',
        name: '가격 오류 상품',
        sellPrice: '-500',
      }

      mockCountProductsByUserId.mockResolvedValue(0)
      mockGetProductByUserIdAndSku.mockResolvedValue(null)

      // Act & Assert
      await expect(service.create(userId, invalidData)).rejects.toThrow(
        '가격은 0 이상이어야 합니다',
      )
    })

    it('유료 플랜에서는 50개 초과해도 생성 가능하다', async () => {
      // Arrange
      const userId = 'user-paid'
      const newData = {
        sku: 'SKU-051',
        name: '51번째 상품',
      }

      mockCountProductsByUserId.mockResolvedValue(50)
      mockGetProductByUserIdAndSku.mockResolvedValue(null)
      mockCreateProduct.mockResolvedValue({ ...mockProduct, ...newData, userId })

      // Act
      const result = await service.create(userId, newData, 'pro')

      // Assert
      expect(result).toBeDefined()
      expect(mockCreateProduct).toHaveBeenCalled()
    })
  })

  // ─── list() 테스트 ────────────────────────────────────────────

  describe('list()', () => {
    it('페이지네이션된 상품 목록과 총 개수를 반환한다', async () => {
      // Arrange
      const userId = 'user-1'
      const productList = [
        mockProduct,
        { ...mockProduct, id: 'product-2', sku: 'SKU-002', name: '상품2' },
      ]

      mockListProducts.mockResolvedValue({ items: productList, total: 2 })

      // Act
      const result = await service.list(userId, { page: 1, limit: 10 })

      // Assert
      expect(result.items).toHaveLength(2)
      expect(result.total).toBe(2)
      expect(mockListProducts).toHaveBeenCalledWith(userId, { page: 1, limit: 10 })
    })

    it('검색어로 상품을 필터링한다', async () => {
      // Arrange
      const userId = 'user-1'
      mockListProducts.mockResolvedValue({ items: [mockProduct], total: 1 })

      // Act
      const result = await service.list(userId, { page: 1, limit: 10, search: '테스트' })

      // Assert
      expect(result.items).toHaveLength(1)
      expect(mockListProducts).toHaveBeenCalledWith(userId, {
        page: 1,
        limit: 10,
        search: '테스트',
      })
    })

    it('상품이 없으면 빈 배열과 0을 반환한다', async () => {
      // Arrange
      mockListProducts.mockResolvedValue({ items: [], total: 0 })

      // Act
      const result = await service.list('user-empty', { page: 1, limit: 10 })

      // Assert
      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
    })
  })

  // ─── update() 테스트 ──────────────────────────────────────────

  describe('update()', () => {
    it('상품 정보를 업데이트한다', async () => {
      // Arrange
      const userId = 'user-1'
      const productId = 'product-uuid-1'
      const updateData = { name: '수정된 상품명', sellPrice: '20000' }
      const updatedProduct = { ...mockProduct, ...updateData }

      mockGetProductById.mockResolvedValue(mockProduct)
      mockUpdateProduct.mockResolvedValue(updatedProduct)

      // Act
      const result = await service.update(userId, productId, updateData)

      // Assert
      expect(result.name).toBe('수정된 상품명')
      expect(mockUpdateProduct).toHaveBeenCalledWith(productId, updateData)
    })

    it('존재하지 않는 상품 업데이트 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.update('user-1', 'non-existent', { name: '테스트' })).rejects.toThrow(
        '상품을 찾을 수 없습니다',
      )
    })

    it('다른 사용자의 상품 업데이트 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue({ ...mockProduct, userId: 'other-user' })

      // Act & Assert
      await expect(service.update('user-1', 'product-uuid-1', {})).rejects.toThrow(
        '상품을 찾을 수 없습니다',
      )
    })
  })

  // ─── delete() 테스트 ──────────────────────────────────────────

  describe('delete()', () => {
    it('상품을 삭제한다', async () => {
      // Arrange
      const userId = 'user-1'
      const productId = 'product-uuid-1'

      mockGetProductById.mockResolvedValue(mockProduct)
      mockDeleteProduct.mockResolvedValue(undefined)

      // Act
      await service.delete(userId, productId)

      // Assert
      expect(mockDeleteProduct).toHaveBeenCalledWith(productId)
    })

    it('존재하지 않는 상품 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.delete('user-1', 'non-existent')).rejects.toThrow(
        '상품을 찾을 수 없습니다',
      )
    })

    it('다른 사용자의 상품 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue({ ...mockProduct, userId: 'other-user' })

      // Act & Assert
      await expect(service.delete('user-1', 'product-uuid-1')).rejects.toThrow(
        '상품을 찾을 수 없습니다',
      )
    })
  })

  // ─── addMapping() 테스트 ──────────────────────────────────────

  describe('addMapping()', () => {
    it('채널 매핑을 추가한다', async () => {
      // Arrange
      const userId = 'user-1'
      const productId = 'product-uuid-1'
      const mappingData = {
        channel: 'smartstore',
        channelProductId: 'ns-12345',
        channelProductName: '스마트스토어 상품명',
      }

      mockGetProductById.mockResolvedValue(mockProduct)
      mockCreateMapping.mockResolvedValue(mockMapping)

      // Act
      const result = await service.addMapping(userId, productId, mappingData)

      // Assert
      expect(result).toBeDefined()
      expect(result.channel).toBe('smartstore')
      expect(mockCreateMapping).toHaveBeenCalledWith({ productId, ...mappingData })
    })

    it('존재하지 않는 상품에 매핑 추가 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue(null)

      // Act & Assert
      await expect(
        service.addMapping('user-1', 'non-existent', {
          channel: 'smartstore',
          channelProductId: 'ns-001',
        }),
      ).rejects.toThrow('상품을 찾을 수 없습니다')
    })

    it('다른 사용자의 상품에 매핑 추가 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue({ ...mockProduct, userId: 'other-user' })

      // Act & Assert
      await expect(
        service.addMapping('user-1', 'product-uuid-1', {
          channel: 'coupang',
          channelProductId: 'cp-001',
        }),
      ).rejects.toThrow('상품을 찾을 수 없습니다')
    })
  })

  // ─── deleteMapping() 테스트 ──────────────────────────────────

  describe('deleteMapping()', () => {
    it('채널 매핑을 삭제한다', async () => {
      // Arrange
      const userId = 'user-1'
      const productId = 'product-uuid-1'
      const mappingId = 'mapping-uuid-1'

      mockGetProductById.mockResolvedValue(mockProduct)
      mockGetMappingById.mockResolvedValue(mockMapping)
      mockDeleteMapping.mockResolvedValue(undefined)

      // Act
      await service.deleteMapping(userId, productId, mappingId)

      // Assert
      expect(mockDeleteMapping).toHaveBeenCalledWith(mappingId)
    })

    it('존재하지 않는 매핑 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue(mockProduct)
      mockGetMappingById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.deleteMapping('user-1', 'product-uuid-1', 'non-existent')).rejects.toThrow(
        '매핑을 찾을 수 없습니다',
      )
    })

    it('다른 상품의 매핑 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetProductById.mockResolvedValue(mockProduct)
      mockGetMappingById.mockResolvedValue({ ...mockMapping, productId: 'other-product' })

      // Act & Assert
      await expect(service.deleteMapping('user-1', 'product-uuid-1', 'mapping-uuid-1')).rejects.toThrow(
        '매핑을 찾을 수 없습니다',
      )
    })
  })
})
