import * as XLSX from 'xlsx'

export interface ExcelOptions {
  supplierName: string
  createdAt: Date
  items: { productName: string; quantity: number; unitPrice: number; subtotal: number }[]
  totalAmount: number
}

// @MX:ANCHOR: 발주서 엑셀 생성 함수 - 이메일 첨부 및 다운로드에서 사용
// @MX:REASON: 이메일 발송 및 직접 다운로드 두 곳에서 호출됨
export function generatePurchaseOrderExcel(options: ExcelOptions): Buffer {
  const wb = XLSX.utils.book_new()

  // 헤더 데이터 구성
  const headerData: (string | number)[][] = [
    ['발주서'],
    ['업체명:', options.supplierName],
    ['발주일:', options.createdAt.toLocaleDateString('ko-KR')],
    [],
    ['상품명', '수량', '단가', '소계'],
    ...options.items.map((item) => [
      item.productName,
      item.quantity,
      item.unitPrice,
      item.subtotal,
    ]),
    [],
    ['합계', '', '', options.totalAmount],
  ]

  const ws = XLSX.utils.aoa_to_sheet(headerData)
  XLSX.utils.book_append_sheet(wb, ws, '발주서')

  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}
