import { describe, it, expect } from 'vitest'
import { mapProduct } from '@/lib/integrations/inthemarket/mappers/product.mapper'
import type { InthemarketRawProduct } from '@/lib/integrations/inthemarket/types'

describe('product.mapper', () => {
  it('should map raw product to MappedProduct', () => {
    const raw: InthemarketRawProduct = {
      productCode: 'A2541-X2808-W7562',
      productName: '온누리 전통 간장',
      sellPrice: 12000,
      stock: 50,
      status: '판매중',
    }

    const result = mapProduct(raw)

    expect(result.channel).toBe('inthemarket')
    expect(result.channelProductId).toBe('A2541-X2808-W7562')
    expect(result.channelProductCode).toBe('A2541-X2808-W7562')
    expect(result.channelProductName).toBe('온누리 전통 간장')
    expect(result.channelSellPrice).toBe(12000)
    expect(result.channelStock).toBe(50)
  })

  it('should handle zero stock', () => {
    const raw: InthemarketRawProduct = {
      productCode: 'B0001',
      productName: '재고없음 상품',
      sellPrice: 5000,
      stock: 0,
      status: '판매중지',
    }

    const result = mapProduct(raw)
    expect(result.channelStock).toBe(0)
  })
})
