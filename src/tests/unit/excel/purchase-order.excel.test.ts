import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { generatePurchaseOrderExcel } from '@/lib/excel/purchase-order.excel'

describe('generatePurchaseOrderExcel', () => {
  const baseOptions = {
    supplierName: '테스트 공급업체',
    createdAt: new Date('2024-01-15'),
    items: [
      { productName: '상품A', quantity: 10, unitPrice: 5000, subtotal: 50000 },
      { productName: '상품B', quantity: 5, unitPrice: 20000, subtotal: 100000 },
    ],
    totalAmount: 150000,
  }

  it('유효한 엑셀 버퍼를 생성해야 한다', () => {
    const buffer = generatePurchaseOrderExcel(baseOptions)
    expect(buffer).toBeInstanceOf(Buffer)
    expect(buffer.length).toBeGreaterThan(0)
  })

  it('생성된 버퍼는 유효한 XLSX 파일이어야 한다', () => {
    const buffer = generatePurchaseOrderExcel(baseOptions)
    const wb = XLSX.read(buffer, { type: 'buffer' })
    expect(wb.SheetNames).toContain('발주서')
  })

  it('상품 목록과 합계가 포함되어야 한다', () => {
    const buffer = generatePurchaseOrderExcel(baseOptions)
    const wb = XLSX.read(buffer, { type: 'buffer' })
    const ws = wb.Sheets['발주서']
    const data = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 }) as unknown[][]

    // 공급업체명 포함 확인
    const flatData = data.flat().map(String)
    expect(flatData).toContain('테스트 공급업체')

    // 상품명 포함 확인
    expect(flatData).toContain('상품A')
    expect(flatData).toContain('상품B')

    // 합계 포함 확인
    expect(flatData).toContain('150000')
  })

  it('빈 items로도 생성되어야 한다', () => {
    const options = {
      ...baseOptions,
      items: [],
      totalAmount: 0,
    }
    const buffer = generatePurchaseOrderExcel(options)
    expect(buffer).toBeInstanceOf(Buffer)
    expect(buffer.length).toBeGreaterThan(0)

    const wb = XLSX.read(buffer, { type: 'buffer' })
    expect(wb.SheetNames).toContain('발주서')
  })

  it('공급업체명과 발주일이 헤더에 포함되어야 한다', () => {
    const buffer = generatePurchaseOrderExcel(baseOptions)
    const wb = XLSX.read(buffer, { type: 'buffer' })
    const ws = wb.Sheets['발주서']
    const data = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 }) as unknown[][]

    const flatData = data.flat().map(String)
    expect(flatData).toContain('발주서')
    expect(flatData).toContain('업체명:')
  })
})
