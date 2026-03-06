import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { smartstoreParser } from '@/lib/parsers/smartstore.parser'

// XLSX 버퍼 생성 헬퍼
function createXlsxBuffer(data: unknown[][]): Buffer {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}

const sampleData = [
  ['주문번호', '주문일시', '구매자명', '구매자연락처', '수취인주소', '상품명', '옵션정보', '수량', '상품가격'],
  ['ORD001', '2024-01-01', '홍길동', '010-1234-5678', '서울시 강남구', '테스트상품A', '없음', '2', '10000'],
  ['ORD002', '2024-01-02', '김철수', '010-9876-5432', '서울시 마포구', '테스트상품B', '없음', '1', '20000'],
]

describe('SmartstoreParser', () => {
  it('스마트스토어 엑셀 파일을 파싱해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(2)
    expect(result.orders[0].channelOrderId).toBe('ORD001')
    expect(result.orders[0].buyerName).toBe('홍길동')
    expect(result.orders[0].buyerPhone).toBe('010-1234-5678')
    expect(result.orders[0].buyerAddress).toBe('서울시 강남구')
    expect(result.orders[0].items[0].quantity).toBe(2)
    expect(result.orders[0].items[0].unitPrice).toBe(10000)
    expect(result.errors).toHaveLength(0)
  })

  it('두 번째 주문도 올바르게 파싱해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders[1].channelOrderId).toBe('ORD002')
    expect(result.orders[1].buyerName).toBe('김철수')
    expect(result.orders[1].items[0].quantity).toBe(1)
    expect(result.orders[1].items[0].unitPrice).toBe(20000)
  })

  it('헤더만 있는 파일은 빈 배열을 반환해야 한다', () => {
    const buffer = createXlsxBuffer([['주문번호', '주문일시', '구매자명', '구매자연락처', '수취인주소', '상품명', '옵션정보', '수량', '상품가격']])
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(0)
  })

  it('주문번호 없는 행은 오류로 처리해야 한다', () => {
    const data = [
      ['주문번호', '주문일시', '구매자명', '구매자연락처', '수취인주소', '상품명', '옵션정보', '수량', '상품가격'],
      ['', '2024-01-01', '홍길동', '010-1234-5678', '서울', '상품A', '', '1', '1000'],
    ]
    const buffer = createXlsxBuffer(data)
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].row).toBe(2)
  })

  it('빈 Buffer는 빈 결과를 반환해야 한다', () => {
    const buffer = Buffer.alloc(0)
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(0)
  })

  it('channel 프로퍼티가 smartstore여야 한다', () => {
    expect(smartstoreParser.channel).toBe('smartstore')
  })

  it('raw 데이터가 포함되어야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = smartstoreParser.parse(buffer, 'xlsx')
    expect(result.orders[0].raw).toBeDefined()
    expect(result.orders[0].raw['주문번호']).toBe('ORD001')
  })
})
