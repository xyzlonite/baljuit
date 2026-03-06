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

vi.mock('@/lib/db/queries/cs-memos', () => ({
  createCsMemo: vi.fn(),
  getCsMemosByUserId: vi.fn(),
  getCsMemoById: vi.fn(),
  updateCsMemo: vi.fn(),
  deleteCsMemo: vi.fn(),
}))

import { CsMemoService } from '@/lib/services/cs-memo.service'
import * as csMemoQueries from '@/lib/db/queries/cs-memos'

// 모킹된 함수 타입 캐스팅
const mockCreateCsMemo = vi.mocked(csMemoQueries.createCsMemo)
const mockGetCsMemosByUserId = vi.mocked(csMemoQueries.getCsMemosByUserId)
const mockGetCsMemoById = vi.mocked(csMemoQueries.getCsMemoById)
const mockUpdateCsMemo = vi.mocked(csMemoQueries.updateCsMemo)
const mockDeleteCsMemo = vi.mocked(csMemoQueries.deleteCsMemo)

// 테스트용 픽스처
const mockMemo = {
  id: 'memo-uuid-1',
  orderId: 'order-uuid-1',
  userId: 'user-1',
  content: '고객이 환불을 요청함',
  tags: ['환불', '긴급'],
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

describe('CsMemoService', () => {
  let service: CsMemoService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new CsMemoService()
  })

  // ─── create() 테스트 ──────────────────────────────────────────

  describe('create()', () => {
    it('주문에 연결된 메모를 생성해야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const orderId = 'order-uuid-1'
      const data = { content: '고객이 환불을 요청함', tags: ['환불'] }

      mockCreateCsMemo.mockResolvedValue(mockMemo)

      // Act
      const result = await service.create(userId, orderId, data)

      // Assert
      expect(result).toBeDefined()
      expect(result.content).toBe('고객이 환불을 요청함')
      expect(result.orderId).toBe(orderId)
      expect(mockCreateCsMemo).toHaveBeenCalledWith({
        userId,
        orderId,
        content: data.content,
        tags: data.tags,
      })
    })

    it('주문 없이도 메모를 생성해야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const data = { content: '일반 CS 메모', tags: [] }
      const memoWithoutOrder = { ...mockMemo, orderId: null }

      mockCreateCsMemo.mockResolvedValue(memoWithoutOrder)

      // Act
      const result = await service.create(userId, null, data)

      // Assert
      expect(result).toBeDefined()
      expect(result.orderId).toBeNull()
      expect(mockCreateCsMemo).toHaveBeenCalledWith({
        userId,
        orderId: null,
        content: data.content,
        tags: data.tags,
      })
    })

    it('빈 content는 거부해야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const data = { content: '', tags: [] }

      // Act & Assert
      await expect(service.create(userId, null, data)).rejects.toThrow(
        '메모 내용은 필수입니다',
      )
      expect(mockCreateCsMemo).not.toHaveBeenCalled()
    })
  })

  // ─── list() 테스트 ────────────────────────────────────────────

  describe('list()', () => {
    it('태그로 메모를 필터링해야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const taggedMemo = { ...mockMemo, tags: ['환불'] }
      const _otherMemo = { ...mockMemo, id: 'memo-uuid-2', tags: ['배송'] }

      // 태그 '환불'로 필터링된 결과만 반환
      mockGetCsMemosByUserId.mockResolvedValue([taggedMemo])

      // Act
      const result = await service.list(userId, { tag: '환불' })

      // Assert
      expect(result).toHaveLength(1)
      expect(result[0].tags).toContain('환불')
      expect(mockGetCsMemosByUserId).toHaveBeenCalledWith(userId, expect.objectContaining({ tag: '환불' }))
    })

    it('필터 없이 전체 메모를 반환해야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const memoList = [mockMemo, { ...mockMemo, id: 'memo-uuid-2' }]

      mockGetCsMemosByUserId.mockResolvedValue(memoList)

      // Act
      const result = await service.list(userId, {})

      // Assert
      expect(result).toHaveLength(2)
      expect(mockGetCsMemosByUserId).toHaveBeenCalledWith(userId, {})
    })
  })

  // ─── update() 테스트 ──────────────────────────────────────────

  describe('update()', () => {
    it('본인 메모만 수정할 수 있어야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const memoId = 'memo-uuid-1'
      const updateData = { content: '수정된 내용' }
      const updatedMemo = { ...mockMemo, content: '수정된 내용' }

      mockGetCsMemoById.mockResolvedValue(mockMemo)
      mockUpdateCsMemo.mockResolvedValue(updatedMemo)

      // Act
      const result = await service.update(userId, memoId, updateData)

      // Assert
      expect(result.content).toBe('수정된 내용')
      expect(mockUpdateCsMemo).toHaveBeenCalledWith(memoId, updateData)
    })

    it('다른 사용자의 메모는 수정할 수 없어야 한다', async () => {
      // Arrange
      mockGetCsMemoById.mockResolvedValue({ ...mockMemo, userId: 'other-user' })

      // Act & Assert
      await expect(
        service.update('user-1', 'memo-uuid-1', { content: '수정 시도' }),
      ).rejects.toThrow('메모를 찾을 수 없습니다')
      expect(mockUpdateCsMemo).not.toHaveBeenCalled()
    })

    it('존재하지 않는 메모 수정 시 에러를 던진다', async () => {
      // Arrange
      mockGetCsMemoById.mockResolvedValue(null)

      // Act & Assert
      await expect(
        service.update('user-1', 'non-existent', { content: '수정 시도' }),
      ).rejects.toThrow('메모를 찾을 수 없습니다')
    })
  })

  // ─── delete() 테스트 ──────────────────────────────────────────

  describe('delete()', () => {
    it('본인 메모만 삭제할 수 있어야 한다', async () => {
      // Arrange
      const userId = 'user-1'
      const memoId = 'memo-uuid-1'

      mockGetCsMemoById.mockResolvedValue(mockMemo)
      mockDeleteCsMemo.mockResolvedValue(undefined)

      // Act
      await service.delete(userId, memoId)

      // Assert
      expect(mockDeleteCsMemo).toHaveBeenCalledWith(memoId)
    })

    it('다른 사용자의 메모는 삭제할 수 없어야 한다', async () => {
      // Arrange
      mockGetCsMemoById.mockResolvedValue({ ...mockMemo, userId: 'other-user' })

      // Act & Assert
      await expect(service.delete('user-1', 'memo-uuid-1')).rejects.toThrow(
        '메모를 찾을 수 없습니다',
      )
      expect(mockDeleteCsMemo).not.toHaveBeenCalled()
    })

    it('존재하지 않는 메모 삭제 시 에러를 던진다', async () => {
      // Arrange
      mockGetCsMemoById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.delete('user-1', 'non-existent')).rejects.toThrow(
        '메모를 찾을 수 없습니다',
      )
    })
  })
})
