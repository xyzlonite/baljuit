import { describe, it, expect } from 'vitest'
import { mapReview } from '@/lib/integrations/inthemarket/mappers/review.mapper'
import type { InthemarketRawReview } from '@/lib/integrations/inthemarket/types'

describe('review.mapper', () => {
  it('should map review with inthemarket and 리뷰 tags', () => {
    const raw: InthemarketRawReview = {
      itemId: 'review-001',
      productName: '온누리 간장',
      authorName: '김고객',
      rating: 5,
      content: '정말 맛있어요!',
      writtenAt: '2024-01-15',
      isReplied: false,
      type: 'review',
    }

    const result = mapReview(raw)

    expect(result.channel).toBe('inthemarket')
    expect(result.channelItemId).toBe('review-001')
    expect(result.type).toBe('review')
    expect(result.rating).toBe(5)
    expect(result.tags).toContain('inthemarket')
    expect(result.tags).toContain('리뷰')
    expect(result.isReplied).toBe(false)
  })

  it('should map inquiry with null rating', () => {
    const raw: InthemarketRawReview = {
      itemId: 'inquiry-001',
      productName: '온누리 된장',
      authorName: '이구매',
      rating: 0,
      content: '재고 있나요?',
      writtenAt: '2024-01-16',
      isReplied: true,
      type: 'inquiry',
    }

    const result = mapReview(raw)

    expect(result.type).toBe('inquiry')
    expect(result.rating).toBeNull()
    expect(result.tags).toContain('문의')
    expect(result.isReplied).toBe(true)
  })
})
