import type { InthemarketRawReview } from '../types'

export interface MappedCsMemo {
  channel: 'inthemarket'
  channelItemId: string
  type: string
  title: string
  content: string
  authorName: string
  rating: number | null
  isReplied: boolean
  tags: string[]
  rawData: InthemarketRawReview
}

export function mapReview(raw: InthemarketRawReview): MappedCsMemo {
  const tag = raw.type === 'review' ? '리뷰' : '문의'
  return {
    channel: 'inthemarket',
    channelItemId: raw.itemId,
    type: raw.type,
    title: raw.productName,
    content: raw.content,
    authorName: raw.authorName,
    rating: raw.type === 'review' ? raw.rating : null,
    isReplied: raw.isReplied,
    tags: ['inthemarket', tag],
    rawData: raw,
  }
}
