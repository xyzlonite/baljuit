import * as XLSX from 'xlsx'
import { OrderParser, ParsedOrder, ParseResult } from './types'

// @MX:NOTE: 지마켓/옥션 엑셀 파일 파서 (동일 포맷 공유)
// 컬럼: 주문번호, 주문일, 구매회원ID, 수취인명, 연락처, 주소, 상품명, 수량, 판매가
export const gmarketParser: OrderParser = {
  channel: 'gmarket',

  parse(buffer: Buffer, _fileType: 'xlsx' | 'csv'): ParseResult {
    const orders: ParsedOrder[] = []
    const errors: { row: number; message: string }[] = []

    if (!buffer || buffer.length === 0) {
      return { orders: [], errors: [] }
    }

    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 })

      if (rows.length < 2) {
        return { orders: [], errors: [] }
      }

      const headers = rows[0] as string[]

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i] as unknown[]
        if (!row || row.length === 0) continue

        try {
          const rowData: Record<string, unknown> = {}
          headers.forEach((header, idx) => {
            rowData[header] = row[idx]
          })

          const channelOrderId = String(rowData['주문번호'] || '')
          if (!channelOrderId) {
            errors.push({ row: i + 1, message: '주문번호가 없습니다' })
            continue
          }

          const order: ParsedOrder = {
            channelOrderId,
            buyerName: String(rowData['수취인명'] || ''),
            buyerPhone: String(rowData['연락처'] || ''),
            buyerAddress: String(rowData['주소'] || ''),
            items: [
              {
                productName: String(rowData['상품명'] || ''),
                quantity: Number(rowData['수량'] || 0),
                unitPrice: Number(rowData['판매가'] || 0),
              },
            ],
            orderedAt: new Date(String(rowData['주문일'] || new Date())),
            raw: rowData,
          }

          orders.push(order)
        } catch (err) {
          errors.push({ row: i + 1, message: String(err) })
        }
      }
    } catch (err) {
      throw new Error(`Invalid file format: ${err}`)
    }

    return { orders, errors }
  },
}
