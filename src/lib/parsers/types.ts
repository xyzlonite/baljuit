// @MX:NOTE: 주문 임포트 파서의 공통 타입 정의
// @MX:SPEC: SPEC-005

export interface ParsedOrderItem {
  productName: string
  quantity: number
  unitPrice: number
  channelProductId?: string
}

export interface ParsedOrder {
  channelOrderId: string
  buyerName: string
  buyerPhone: string
  buyerAddress: string
  items: ParsedOrderItem[]
  orderedAt: Date
  raw: Record<string, unknown>
}

export interface ParseResult {
  orders: ParsedOrder[]
  errors: { row: number; message: string }[]
}

// @MX:ANCHOR: 모든 파서가 구현해야 하는 인터페이스
// @MX:REASON: 채널별 파서의 공통 계약 - fan_in >= 4 (smartstore, coupang, elevenst, gmarket)
export interface OrderParser {
  channel: string
  parse(buffer: Buffer, fileType: 'xlsx' | 'csv'): ParseResult
}

export interface ImportResult {
  created: number
  skipped: number
  failed: { row: number; error: string }[]
}
