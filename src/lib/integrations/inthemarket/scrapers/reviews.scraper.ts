import { parse as parseHtml } from 'node-html-parser'
import type { InthemarketSession, InthemarketRawReview } from '../types'
import { fetchWithSession } from '../session'

const BASE_URL = 'https://inthemarket.co.kr/subAdmin'
const PAGE_SIZE = 50

export async function scrapeReviews(
  session: InthemarketSession,
): Promise<InthemarketRawReview[]> {
  const [reviews, inquiries] = await Promise.all([
    scrapeByType(session, '상품리뷰'),
    scrapeByType(session, '상품문의'),
  ])
  return [...reviews, ...inquiries]
}

async function scrapeByType(
  session: InthemarketSession,
  ptType: '상품리뷰' | '상품문의',
): Promise<InthemarketRawReview[]> {
  const allItems: InthemarketRawReview[] = []
  let page = 1

  while (true) {
    const url = `${BASE_URL}/_product_talk.list.php?pt_type=${encodeURIComponent(ptType)}&page=${page}&limit=${PAGE_SIZE}`
    const response = await fetchWithSession(url, session)

    if (!response.ok) {
      throw new Error(
        `Failed to fetch ${ptType} list: ${response.status}`,
      )
    }

    const html = await response.text()
    const items = parseReviewsHtml(
      html,
      ptType === '상품리뷰' ? 'review' : 'inquiry',
    )

    if (items.length === 0) break

    allItems.push(...items)
    if (items.length < PAGE_SIZE) break
    page++
  }

  return allItems
}

function parseReviewsHtml(
  html: string,
  type: 'review' | 'inquiry',
): InthemarketRawReview[] {
  const root = parseHtml(html)
  const rows = root.querySelectorAll('table.list_table tbody tr')

  return rows
    .filter((row) => !row.classList.contains('no_data'))
    .map((row) => {
      const cells = row.querySelectorAll('td')
      if (cells.length < 4) return null

      const ratingEl = cells[3]?.querySelector('.star_rating')
      const ratingText = ratingEl?.text.trim() ?? ''
      const rating = parseInt(ratingText, 10) || 0

      return {
        itemId:
          row.getAttribute('data-id') ?? cells[0]?.text.trim() ?? '',
        productName: cells[1]?.text.trim() ?? '',
        authorName: cells[2]?.text.trim() ?? '',
        rating,
        content: cells[4]?.text.trim() ?? '',
        writtenAt: cells[5]?.text.trim() ?? '',
        isReplied: (cells[6]?.text.trim() ?? '') === '답변완료',
        type,
      } satisfies InthemarketRawReview
    })
    .filter(
      (r): r is InthemarketRawReview => r !== null && r.itemId !== '',
    )
}
