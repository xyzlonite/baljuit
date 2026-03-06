import {
  createCsMemo,
  getCsMemosByUserId,
  getCsMemoById,
  updateCsMemo,
  deleteCsMemo,
  type CsMemo,
  type CsMemoFilters,
} from '@/lib/db/queries/cs-memos'

// @MX:ANCHOR: CsMemoService - SPEC-009 CS 메모 관리 서비스 진입점
// @MX:REASON: 모든 CS 메모 CRUD 작업이 이 서비스를 통해 이루어짐 (fan_in >= 3)
// @MX:SPEC: SPEC-009
export class CsMemoService {
  // CS 메모 생성
  async create(
    userId: string,
    orderId: string | null,
    data: { content: string; tags: string[] },
  ): Promise<CsMemo> {
    // 빈 content 검증
    if (!data.content || data.content.trim().length === 0) {
      throw new Error('메모 내용은 필수입니다')
    }

    return createCsMemo({
      userId,
      orderId,
      content: data.content,
      tags: data.tags,
    })
  }

  // CS 메모 목록 조회 (필터 포함)
  async list(userId: string, filters: CsMemoFilters): Promise<CsMemo[]> {
    return getCsMemosByUserId(userId, filters)
  }

  // CS 메모 수정 (소유권 확인 포함)
  async update(
    userId: string,
    id: string,
    data: { content?: string; tags?: string[] },
  ): Promise<CsMemo> {
    const memo = await getCsMemoById(id)
    if (!memo || memo.userId !== userId) {
      throw new Error('메모를 찾을 수 없습니다')
    }
    return updateCsMemo(id, data)
  }

  // CS 메모 삭제 (소유권 확인 포함)
  async delete(userId: string, id: string): Promise<void> {
    const memo = await getCsMemoById(id)
    if (!memo || memo.userId !== userId) {
      throw new Error('메모를 찾을 수 없습니다')
    }
    return deleteCsMemo(id)
  }
}

// 싱글톤 인스턴스 export
export const csMemoService = new CsMemoService()
