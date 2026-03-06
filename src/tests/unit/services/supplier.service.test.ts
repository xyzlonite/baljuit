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

vi.mock('@/lib/db/queries/suppliers', () => ({
  getSuppliersByUserId: vi.fn(),
  getSupplierById: vi.fn(),
  createSupplier: vi.fn(),
  updateSupplier: vi.fn(),
  deleteSupplier: vi.fn(),
  countSuppliersByUserId: vi.fn(),
  getSupplierByUserIdAndName: vi.fn(),
}))

vi.mock('@/lib/db/queries/products', () => ({
  countProductsBySupplierId: vi.fn(),
}))

import { SupplierService } from '@/lib/services/supplier.service'
import * as supplierQueries from '@/lib/db/queries/suppliers'
import * as productQueries from '@/lib/db/queries/products'

// 모킹된 함수들에 대한 타입 캐스팅
const mockGetSuppliersByUserId = vi.mocked(supplierQueries.getSuppliersByUserId)
const mockGetSupplierById = vi.mocked(supplierQueries.getSupplierById)
const mockCreateSupplier = vi.mocked(supplierQueries.createSupplier)
const mockUpdateSupplier = vi.mocked(supplierQueries.updateSupplier)
const mockDeleteSupplier = vi.mocked(supplierQueries.deleteSupplier)
const mockCountSuppliersByUserId = vi.mocked(supplierQueries.countSuppliersByUserId)
const mockGetSupplierByUserIdAndName = vi.mocked(supplierQueries.getSupplierByUserIdAndName)
const mockCountProductsBySupplierId = vi.mocked(productQueries.countProductsBySupplierId)

// 테스트용 공급업체 픽스처
const mockSupplier = {
  id: 'supplier-uuid-1',
  userId: 'user-1',
  name: '테스트 공급업체',
  contactName: '홍길동',
  email: 'test@supplier.com',
  phone: '010-1234-5678',
  memo: '테스트 메모',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

describe('SupplierService', () => {
  let service: SupplierService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new SupplierService()
  })

  // ─── create() 테스트 ──────────────────────────────────────────

  describe('create()', () => {
    it('유효한 데이터로 공급업체를 생성한다', async () => {
      // Arrange
      const userId = 'user-1'
      const newData = {
        name: '새 공급업체',
        contactName: '홍길동',
        email: 'new@supplier.com',
        phone: '010-9999-0000',
        memo: '',
      }

      mockCountSuppliersByUserId.mockResolvedValue(0)
      mockGetSupplierByUserIdAndName.mockResolvedValue(null)
      mockCreateSupplier.mockResolvedValue({ ...mockSupplier, ...newData })

      // Act
      const result = await service.create(userId, newData)

      // Assert
      expect(result).toBeDefined()
      expect(result.name).toBe('새 공급업체')
      expect(mockCreateSupplier).toHaveBeenCalledWith({
        userId,
        ...newData,
      })
    })

    it('동일 사용자의 중복 이름으로 생성 시 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-1'
      const duplicateData = {
        name: '기존 공급업체',
        contactName: null,
        email: null,
        phone: null,
        memo: null,
      }

      mockCountSuppliersByUserId.mockResolvedValue(1)
      mockGetSupplierByUserIdAndName.mockResolvedValue(mockSupplier) // 중복 존재

      // Act & Assert
      await expect(service.create(userId, duplicateData)).rejects.toThrow(
        '이미 존재하는 공급업체 이름입니다',
      )
    })

    it('무료 플랜에서 3개 초과 시 플랜 제한 에러를 던진다', async () => {
      // Arrange
      const userId = 'user-free'
      const newData = {
        name: '4번째 공급업체',
        contactName: null,
        email: null,
        phone: null,
        memo: null,
      }

      // 이미 3개 존재
      mockCountSuppliersByUserId.mockResolvedValue(3)

      // Act & Assert
      await expect(service.create(userId, newData, 'free')).rejects.toThrow(
        '플랜 한도를 초과했습니다',
      )
    })

    it('유료 플랜에서는 3개 초과해도 생성 가능하다', async () => {
      // Arrange
      const userId = 'user-paid'
      const newData = {
        name: '4번째 공급업체',
        contactName: null,
        email: null,
        phone: null,
        memo: null,
      }

      mockCountSuppliersByUserId.mockResolvedValue(3)
      mockGetSupplierByUserIdAndName.mockResolvedValue(null) // 중복 없음
      mockCreateSupplier.mockResolvedValue({ ...mockSupplier, ...newData, userId })

      // Act
      const result = await service.create(userId, newData, 'pro')

      // Assert
      expect(result).toBeDefined()
      expect(mockCreateSupplier).toHaveBeenCalled()
    })
  })

  // ─── list() 테스트 ────────────────────────────────────────────

  describe('list()', () => {
    it('사용자의 공급업체 목록을 반환한다', async () => {
      // Arrange
      const userId = 'user-1'
      const supplierList = [mockSupplier, { ...mockSupplier, id: 'supplier-2', name: '공급업체2' }]

      mockGetSuppliersByUserId.mockResolvedValue(supplierList)

      // Act
      const result = await service.list(userId)

      // Assert
      expect(result).toHaveLength(2)
      expect(mockGetSuppliersByUserId).toHaveBeenCalledWith(userId)
    })

    it('공급업체가 없으면 빈 배열을 반환한다', async () => {
      // Arrange
      mockGetSuppliersByUserId.mockResolvedValue([])

      // Act
      const result = await service.list('user-empty')

      // Assert
      expect(result).toEqual([])
    })
  })

  // ─── update() 테스트 ──────────────────────────────────────────

  describe('update()', () => {
    it('공급업체 정보를 업데이트한다', async () => {
      // Arrange
      const userId = 'user-1'
      const supplierId = 'supplier-uuid-1'
      const updateData = { contactName: '이순신', phone: '010-0000-1111' }
      const updatedSupplier = { ...mockSupplier, ...updateData }

      mockGetSupplierById.mockResolvedValue(mockSupplier)
      mockUpdateSupplier.mockResolvedValue(updatedSupplier)

      // Act
      const result = await service.update(userId, supplierId, updateData)

      // Assert
      expect(result.contactName).toBe('이순신')
      expect(mockUpdateSupplier).toHaveBeenCalledWith(supplierId, updateData)
    })

    it('존재하지 않는 공급업체 업데이트 시 에러를 던진다', async () => {
      // Arrange
      mockGetSupplierById.mockResolvedValue(null)

      // Act & Assert
      await expect(
        service.update('user-1', 'non-existent', { contactName: '테스트' }),
      ).rejects.toThrow('공급업체를 찾을 수 없습니다')
    })

    it('다른 사용자의 공급업체 업데이트 시 에러를 던진다', async () => {
      // Arrange
      mockGetSupplierById.mockResolvedValue({ ...mockSupplier, userId: 'other-user' })

      // Act & Assert
      await expect(service.update('user-1', 'supplier-uuid-1', {})).rejects.toThrow(
        '공급업체를 찾을 수 없습니다',
      )
    })
  })

  // ─── delete() 테스트 ──────────────────────────────────────────

  describe('delete()', () => {
    it('연결된 상품이 없을 때 공급업체를 삭제한다', async () => {
      // Arrange
      const userId = 'user-1'
      const supplierId = 'supplier-uuid-1'

      mockGetSupplierById.mockResolvedValue(mockSupplier)
      mockCountProductsBySupplierId.mockResolvedValue(0) // 연결 상품 없음
      mockDeleteSupplier.mockResolvedValue(undefined)

      // Act
      await service.delete(userId, supplierId)

      // Assert
      expect(mockDeleteSupplier).toHaveBeenCalledWith(supplierId)
    })

    it('연결된 상품이 있을 때 삭제를 거부한다', async () => {
      // Arrange
      mockGetSupplierById.mockResolvedValue(mockSupplier)
      mockCountProductsBySupplierId.mockResolvedValue(5) // 5개 상품 연결됨

      // Act & Assert
      await expect(service.delete('user-1', 'supplier-uuid-1')).rejects.toThrow(
        '연결된 상품이 있어 공급업체를 삭제할 수 없습니다',
      )
    })

    it('존재하지 않는 공급업체 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetSupplierById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.delete('user-1', 'non-existent')).rejects.toThrow(
        '공급업체를 찾을 수 없습니다',
      )
    })

    it('다른 사용자의 공급업체 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetSupplierById.mockResolvedValue({ ...mockSupplier, userId: 'other-user' })

      // Act & Assert
      await expect(service.delete('user-1', 'supplier-uuid-1')).rejects.toThrow(
        '공급업체를 찾을 수 없습니다',
      )
    })
  })
})
