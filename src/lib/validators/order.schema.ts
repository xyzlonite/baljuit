import { z } from 'zod'

// 채널 옵션
export const CHANNEL_OPTIONS = [
  { value: 'manual', label: '수동입력' },
  { value: 'smartstore', label: '네이버 스마트스토어' },
  { value: 'coupang', label: '쿠팡' },
  { value: 'gmarket', label: '지마켓' },
  { value: '11st', label: '11번가' },
  { value: 'auction', label: '옥션' },
] as const

// 주문 상태 옵션
export const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: '대기중' },
  { value: 'ordered', label: '주문완료' },
  { value: 'shipped', label: '배송중' },
  { value: 'completed', label: '완료' },
  { value: 'cancelled', label: '취소' },
] as const

export const channelSchema = z.enum([
  'manual',
  'smartstore',
  'coupang',
  'gmarket',
  '11st',
  'auction',
])

export const orderStatusSchema = z.enum([
  'pending',
  'ordered',
  'shipped',
  'completed',
  'cancelled',
])

// 주문 아이템 스키마
export const orderItemSchema = z.object({
  productId: z.string().uuid().optional().nullable(),
  productName: z.string().min(1, '상품명을 입력하세요'),
  quantity: z.number().int().positive('수량은 1 이상이어야 합니다'),
  unitPrice: z.number().nonnegative().optional().nullable(),
  supplyPrice: z.number().nonnegative().optional().nullable(),
})

// 주문 생성 스키마
export const createOrderSchema = z.object({
  channel: channelSchema,
  channelOrderId: z.string().max(100).optional().nullable(),
  buyerName: z.string().max(100).optional().nullable(),
  buyerPhone: z.string().max(50).optional().nullable(),
  buyerAddress: z.string().optional().nullable(),
  orderedAt: z.coerce.date().optional().nullable(),
  items: z.array(orderItemSchema).min(1, '주문 항목을 1개 이상 추가하세요'),
})

// 주문 업데이트 스키마
export const updateOrderSchema = z.object({
  buyerName: z.string().max(100).optional().nullable(),
  buyerPhone: z.string().max(50).optional().nullable(),
  buyerAddress: z.string().optional().nullable(),
})

// 상태 변경 스키마
export const updateStatusSchema = z.object({
  status: orderStatusSchema,
})

// 주문 목록 필터 스키마
export const orderFiltersSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  channel: channelSchema.optional(),
  status: orderStatusSchema.optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>
export type OrderFiltersInput = z.infer<typeof orderFiltersSchema>
