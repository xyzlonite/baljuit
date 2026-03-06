import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { coupangParser } from '@/lib/parsers/coupang.parser'

function createXlsxBuffer(data: unknown[][]): Buffer {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}

const sampleData = [
  ['주문번호', '주문일', '구매자', '연락처', '배송지', '등록상품명', '수량', '판매가'],
  ['CP001', '2024-01-01', '이영희', '010-1111-2222', '부산시 해운대구', '쿠팡상품A', '3', '15000'],
  ['CP002', '2024-01-02', '박민수', '010-3333-4444', '인천시 남동구', '쿠팡상품B', '2', '25000'],
]

describe('CoupangParser', () => {
  it('쿠팡 엑셀 파일을 파싱해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = coupangParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(2)
    expect(result.orders[0].channelOrderId).toBe('CP001')
    expect(result.orders[0].buyerName).toBe('이영희')
    expect(result.orders[0].buyerPhone).toBe('010-1111-2222')
    expect(result.orders[0].buyerAddress).toBe('부산시 해운대구')
    expect(result.orders[0].items[0].quantity).toBe(3)
    expect(result.orders[0].items[0].unitPrice).toBe(15000)
    expect(result.errors).toHaveLength(0)
  })

  it('헤더만 있는 파일은 빈 배열을 반환해야 한다', () => {
    const buffer = createXlsxBuffer([['주문번호', '주문일', '구매자', '연락처', '배송지', '등록상품명', '수량', '판매가']])
    const result = coupangParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('주문번호 없는 행은 오류로 처리해야 한다', () => {
    const data = [
      ['주문번호', '주문일', '구매자', '연락처', '배송지', '등록상품명', '수량', '판매가'],
      ['', '2024-01-01', '이영희', '010-1111-2222', '부산', '상품A', '1', '1000'],
    ]
    const buffer = createXlsxBuffer(data)
    const result = coupangParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
  })

  it('빈 Buffer는 빈 결과를 반환해야 한다', () => {
    const buffer = Buffer.alloc(0)
    const result = coupangParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('channel 프로퍼티가 coupang이어야 한다', () => {
    expect(coupangParser.channel).toBe('coupang')
  })
})
