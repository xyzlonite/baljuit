import { parse as parseHtml } from 'node-html-parser'
import type { InthemarketSession, InthemarketRawProduct } from '../types'
import { fetchWithSession } from '../session'

const BASE_URL = 'https://inthemarket.co.kr/subAdmin'
const PAGE_SIZE = 50

export async function scrapeProducts(
  session: InthemarketSession,
): Promise<InthemarketRawProduct[]> {
  const allProducts: InthemarketRawProduct[] = []
  let page = 1

  while (true) {
    const url = `${BASE_URL}/_product.list.php?pass_input_type=&pass_input_value=&page=${page}&limit=${PAGE_SIZE}`
    const response = await fetchWithSession(url, session)

    if (!response.ok) {
      throw new Error(
        `Failed to fetch product list page ${page}: ${response.status}`,
      )
    }

    const html = await response.text()
    const products = parseProductsHtml(html)

    if (products.length === 0) break

    allProducts.push(...products)

    // Check if last page
    if (products.length < PAGE_SIZE) break
    page++
  }

  return allProducts
}

function parseProductsHtml(html: string): InthemarketRawProduct[] {
  const root = parseHtml(html)
  const rows = root.querySelectorAll('table.list_table tbody tr')

  return rows
    .filter((row) => !row.classList.contains('no_data'))
    .map((row) => {
      const cells = row.querySelectorAll('td')
      if (cells.length < 5) return null

      return {
        productCode: cells[1]?.text.trim() ?? '',
        productName: cells[2]?.text.trim() ?? '',
        sellPrice: parsePrice(cells[3]?.text.trim() ?? '0'),
        stock: parseInt(cells[4]?.text.trim() ?? '0', 10),
        status: cells[5]?.text.trim() ?? '판매중',
      } satisfies InthemarketRawProduct
    })
    .filter(
      (p): p is InthemarketRawProduct => p !== null && p.productCode !== '',
    )
}

function parsePrice(priceStr: string): number {
  return parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0
}
