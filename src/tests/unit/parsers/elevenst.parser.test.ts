import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { elevenstParser } from '@/lib/parsers/elevenst.parser'

function createXlsxBuffer(data: unknown[][]): Buffer {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}

const sampleData = [
  ['주문번호', '주문일', '구매자명', '연락처', '주소', '상품명', '수량', '구매가'],
  ['11ST001', '2024-01-01', '최지원', '010-5555-6666', '대구시 중구', '11번가상품A', '1', '30000'],
  ['11ST002', '2024-01-02', '정현수', '010-7777-8888', '광주시 북구', '11번가상품B', '2', '45000'],
]

describe('ElevenstParser', () => {
  it('11번가 엑셀 파일을 파싱해야 한다', () => {
    const buffer = createXlsxBuffer(sampleData)
    const result = elevenstParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(2)
    expect(result.orders[0].channelOrderId).toBe('11ST001')
    expect(result.orders[0].buyerName).toBe('최지원')
    expect(result.orders[0].buyerPhone).toBe('010-5555-6666')
    expect(result.orders[0].buyerAddress).toBe('대구시 중구')
    expect(result.orders[0].items[0].quantity).toBe(1)
    expect(result.orders[0].items[0].unitPrice).toBe(30000)
    expect(result.errors).toHaveLength(0)
  })

  it('헤더만 있는 파일은 빈 배열을 반환해야 한다', () => {
    const buffer = createXlsxBuffer([['주문번호', '주문일', '구매자명', '연락처', '주소', '상품명', '수량', '구매가']])
    const result = elevenstParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('주문번호 없는 행은 오류로 처리해야 한다', () => {
    const data = [
      ['주문번호', '주문일', '구매자명', '연락처', '주소', '상품명', '수량', '구매가'],
      ['', '2024-01-01', '최지원', '010-5555-6666', '대구', '상품A', '1', '1000'],
    ]
    const buffer = createXlsxBuffer(data)
    const result = elevenstParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
  })

  it('빈 Buffer는 빈 결과를 반환해야 한다', () => {
    const buffer = Buffer.alloc(0)
    const result = elevenstParser.parse(buffer, 'xlsx')
    expect(result.orders).toHaveLength(0)
  })

  it('channel 프로퍼티가 11st이어야 한다', () => {
    expect(elevenstParser.channel).toBe('11st')
  })
})
