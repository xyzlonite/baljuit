// @MX:ANCHOR: 파서 레지스트리 - 채널명으로 파서를 조회하는 진입점
// @MX:REASON: fan_in >= 3 (import API route, confirm API route, ImportForm)
import { smartstoreParser } from './smartstore.parser'
import { coupangParser } from './coupang.parser'
import { elevenstParser } from './elevenst.parser'
import { gmarketParser } from './gmarket.parser'
import { OrderParser } from './types'

export const parsers: Record<string, OrderParser> = {
  smartstore: smartstoreParser,
  coupang: coupangParser,
  '11st': elevenstParser,
  gmarket: gmarketParser,
  auction: gmarketParser, // 지마켓과 동일 포맷
}

export type { ParsedOrder, ParsedOrderItem, ParseResult, OrderParser, ImportResult } from './types'
