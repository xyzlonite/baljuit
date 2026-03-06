import * as XLSX from 'xlsx'
import { OrderParser, ParsedOrder, ParseResult } from './types'

// @MX:NOTE: 스마트스토어 엑셀 파일 파서
// 컬럼: 주문번호, 주문일시, 구매자명, 구매자연락처, 수취인주소, 상품명, 옵션정보, 수량, 상품가격
export const smartstoreParser: OrderParser = {
  channel: 'smartstore',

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
            buyerName: String(rowData['구매자명'] || ''),
            buyerPhone: String(rowData['구매자연락처'] || ''),
            buyerAddress: String(rowData['수취인주소'] || ''),
            items: [
              {
                productName: String(rowData['상품명'] || ''),
                quantity: Number(rowData['수량'] || 0),
                unitPrice: Number(rowData['상품가격'] || 0),
              },
            ],
            orderedAt: new Date(String(rowData['주문일시'] || new Date())),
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
