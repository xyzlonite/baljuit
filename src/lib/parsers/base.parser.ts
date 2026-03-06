// @MX:NOTE: 모든 채널 파서에서 공통으로 사용하는 XLSX 파싱 유틸리티
import * as XLSX from 'xlsx'
import { ParsedOrder, ParseResult } from './types'

export type RowMapper = (
  rowData: Record<string, unknown>,
  rowIndex: number,
) => ParsedOrder | null

/**
 * XLSX/CSV 버퍼를 읽어 각 행을 rowMapper로 변환하는 공통 파서
 */
export function parseXlsxBuffer(
  buffer: Buffer,
  rowMapper: RowMapper,
  requiredField: string,
  requiredErrorMessage: string,
): ParseResult {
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

        // 필수 필드 검사
        const fieldValue = String(rowData[requiredField] || '')
        if (!fieldValue) {
          errors.push({ row: i + 1, message: requiredErrorMessage })
          continue
        }

        const order = rowMapper(rowData, i + 1)
        if (order) {
          orders.push(order)
        }
      } catch (err) {
        errors.push({ row: i + 1, message: String(err) })
      }
    }
  } catch (err) {
    throw new Error(`Invalid file format: ${err}`)
  }

  return { orders, errors }
}
