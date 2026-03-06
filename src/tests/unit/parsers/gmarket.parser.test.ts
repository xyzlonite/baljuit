import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { gmarketParser } from '@/lib/parsers/gmarket.parser'

function createXlsxBuffer(data: unknown[][]): Buffer {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}

const sampleData = [
  ['주문번호', '주문일', '구매회원ID', '수취인명', '연락처', '주소', '상품명', '수량', '판매가'],
  ['GM001', '2024-01-01', 'buyer123', '김하나', '010-9999-0000', '울산시 남구', '지마켓상품A', '2', '12000'],
  ['GM002', '2024-01-02', 'buyer456', '이두나', '010-1212-3434', '수원시 영통구', '지마켓상품B', '1', '18000'],
]

describe('GmarketParser', () => {
  it('지마켓 엑셀 파일을 파싱해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = gmarketParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(2)
    expect(result.orders[0].channelOrderId).toBe('GM001')
    expect(result.orders[0].buyerName).toBe('김하나')
    expect(result.orders[0].buyerPhone).toBe('010-9999-0000')
    expect(result.orders[0].buyerAddress).toBe('울산시 남구')
    expect(result.orders[0].items[0].quantity).toBe(2)
    expect(result.orders[0].items[0].unitPrice).toBe(12000)
    expect(result.errors).toHaveLength(0)
  })

  it('헤더만 있는 파일은 빈 배열을 반환해야 한다', () => {
    const buffer = createXlsxBuffer([['주문번호', '주문일', '구매회원ID', '수취인명', '연락처', '주소', '상품명', '수량', '판매가']])
    const result = gmarketParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('주문번호 없는 행은 오류로 처리해야 한다', () => {
    const data = [
      ['주문번호', '주문일', '구매회원ID', '수취인명', '연락처', '주소', '상품명', '수량', '판매가'],
      ['', '2024-01-01', 'buyer123', '김하나', '010-9999-0000', '울산', '상품A', '1', '1000'],
    ]
    const buffer = createXlsxBuffer(data)
    const result = gmarketParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
  })

  it('빈 Buffer는 빈 결과를 반환해야 한다', () => {
    const buffer = Buffer.alloc(0)
    const result = gmarketParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('channel 프로퍼티가 gmarket이어야 한다', () => {
    expect(gmarketParser.channel).toBe('gmarket')
  })

  it('수취인명을 buyerName으로 매핑해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = gmarketParser.parse(buffer, 'xlsx')
    expect(result.orders[1].buyerName).toBe('이두나')
    expect(result.orders[1].buyerPhone).toBe('010-1212-3434')
  })
})
