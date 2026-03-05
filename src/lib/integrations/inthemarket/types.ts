// Inthemarket raw data type definitions

export interface InthemarketCredentials {
  username: string
  password: string
}

export interface InthemarketSession {
  cookies: Record<string, string>
  expiresAt: number
  pvsc?: string // _PVSC token (Base64 encoded search conditions)
  searchQue?: string // _search_que (SQL WHERE conditions)
}

export interface InthemarketRawOrder {
  orderNo: string // Order number W00001-00001-00001
  orderDate: string // Order date
  productCode: string // Product code
  productName: string // Product name
  optionName: string // Option name
  quantity: number // Quantity
  price: number // Price
  buyerName: string // Buyer name
  buyerPhone: string // Buyer phone
  receiverName: string // Receiver name
  receiverPhone: string // Receiver phone
  receiverAddress: string // Delivery address
  deliveryMemo: string // Delivery memo
  deliveryStatus: string // Delivery status (배송준비|배송중|배송완료)
  trackingNo: string // Tracking number
  courierName: string // Courier name
}

export interface InthemarketRawProduct {
  productCode: string // A2541-X2808-W7562
  productName: string
  sellPrice: number
  stock: number
  status: string // 판매중|판매중지
}

export interface InthemarketRawReview {
  itemId: string
  productName: string
  authorName: string
  rating: number
  content: string
  writtenAt: string
  isReplied: boolean
  replyContent?: string
  type: 'review' | 'inquiry'
}

export interface InthemarketSyncResult {
  orders: { synced: number; skipped: number; errors: number }
  products: { synced: number; skipped: number; errors: number }
  reviews: { synced: number; skipped: number; errors: number }
  startedAt: Date
  completedAt: Date
}
