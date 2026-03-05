import type { InthemarketRawProduct } from '../types'

export interface MappedProduct {
  channel: 'inthemarket'
  channelProductId: string
  channelProductCode: string
  channelProductName: string
  channelSellPrice: number
  channelStock: number
}

export function mapProduct(raw: InthemarketRawProduct): MappedProduct {
  return {
    channel: 'inthemarket',
    channelProductId: raw.productCode,
    channelProductCode: raw.productCode,
    channelProductName: raw.productName,
    channelSellPrice: raw.sellPrice,
    channelStock: raw.stock,
  }
}
