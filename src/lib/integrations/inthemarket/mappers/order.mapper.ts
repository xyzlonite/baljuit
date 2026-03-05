import type { InthemarketRawOrder } from '../types'

// Inthemarket delivery status -> Baljuit order status mapping
const STATUS_MAP: Record<string, string> = {
  배송준비: 'pending',
  배송중: 'shipped',
  배송완료: 'completed',
}

export interface MappedOrder {
  channel: 'inthemarket'
  channelOrderId: string
  status: string
  orderedAt: Date
  buyerName: string
  buyerPhone: string
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  deliveryMemo: string
  totalAmount: number
  rawData: InthemarketRawOrder
  items: MappedOrderItem[]
}

export interface MappedOrderItem {
  channelProductId: string
  channelProductName: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export function mapOrder(raw: InthemarketRawOrder): MappedOrder {
  return {
    channel: 'inthemarket',
    channelOrderId: raw.orderNo,
    status: STATUS_MAP[raw.deliveryStatus] ?? 'pending',
    orderedAt: parseDate(raw.orderDate),
    buyerName: raw.buyerName,
    buyerPhone: raw.buyerPhone,
    receiverName: raw.receiverName,
    receiverPhone: raw.receiverPhone,
    receiverAddress: raw.receiverAddress,
    deliveryMemo: raw.deliveryMemo,
    totalAmount: raw.price * raw.quantity,
    rawData: raw,
    items: [
      {
        channelProductId: raw.productCode,
        channelProductName:
          raw.productName + (raw.optionName ? ` (${raw.optionName})` : ''),
        quantity: raw.quantity,
        unitPrice: raw.price,
        totalPrice: raw.price * raw.quantity,
      },
    ],
  }
}

// Merge multiple product rows with the same order number into one order
export function groupOrdersByOrderNo(
  raws: InthemarketRawOrder[],
): MappedOrder[] {
  const orderMap = new Map<string, MappedOrder>()

  for (const raw of raws) {
    const existing = orderMap.get(raw.orderNo)
    const item: MappedOrderItem = {
      channelProductId: raw.productCode,
      channelProductName:
        raw.productName + (raw.optionName ? ` (${raw.optionName})` : ''),
      quantity: raw.quantity,
      unitPrice: raw.price,
      totalPrice: raw.price * raw.quantity,
    }

    if (existing) {
      existing.items.push(item)
      existing.totalAmount += item.totalPrice
    } else {
      orderMap.set(raw.orderNo, {
        channel: 'inthemarket',
        channelOrderId: raw.orderNo,
        status: STATUS_MAP[raw.deliveryStatus] ?? 'pending',
        orderedAt: parseDate(raw.orderDate),
        buyerName: raw.buyerName,
        buyerPhone: raw.buyerPhone,
        receiverName: raw.receiverName,
        receiverPhone: raw.receiverPhone,
        receiverAddress: raw.receiverAddress,
        deliveryMemo: raw.deliveryMemo,
        totalAmount: item.totalPrice,
        rawData: raw,
        items: [item],
      })
    }
  }

  return Array.from(orderMap.values())
}

function parseDate(dateStr: string): Date {
  // Support YYYY-MM-DD or YYYY.MM.DD format
  const normalized = dateStr.replace(/\./g, '-')
  const date = new Date(normalized)
  return isNaN(date.getTime()) ? new Date() : date
}
