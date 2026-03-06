import { z } from 'zod'

// 발주서 생성 요청 스키마
export const generatePurchaseOrderSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  supplierIds: z.array(z.string().uuid()).optional(),
})

// 발주서 아이템 수정 스키마
export const updatePurchaseOrderItemSchema = z.object({
  id: z.string().uuid(),
  quantity: z.number().int().positive().optional(),
  unitPrice: z.number().nonnegative().optional(),
})

// 발주서 수정 요청 스키마
export const updatePurchaseOrderSchema = z.object({
  items: z.array(updatePurchaseOrderItemSchema),
})

export type GeneratePurchaseOrderInput = z.infer<typeof generatePurchaseOrderSchema>
export type UpdatePurchaseOrderInput = z.infer<typeof updatePurchaseOrderSchema>
