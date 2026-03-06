import { describe, it, expect } from 'vitest'
import { parsers } from '@/lib/parsers'

describe('Parsers Index', () => {
  it('smartstore 파서가 등록되어 있어야 한다', () => {
    expect(parsers['smartstore']).toBeDefined()
    expect(parsers['smartstore'].channel).toBe('smartstore')
  })

  it('coupang 파서가 등록되어 있어야 한다', () => {
    expect(parsers['coupang']).toBeDefined()
    expect(parsers['coupang'].channel).toBe('coupang')
  })

  it('11st 파서가 등록되어 있어야 한다', () => {
    expect(parsers['11st']).toBeDefined()
    expect(parsers['11st'].channel).toBe('11st')
  })

  it('gmarket 파서가 등록되어 있어야 한다', () => {
    expect(parsers['gmarket']).toBeDefined()
    expect(parsers['gmarket'].channel).toBe('gmarket')
  })

  it('auction 파서가 gmarket과 동일해야 한다', () => {
    expect(parsers['auction']).toBeDefined()
    expect(parsers['auction']).toBe(parsers['gmarket'])
  })
})
