import { z } from 'zod'

// CS 메모 생성 스키마
export const csMemoCreateSchema = z.object({
  orderId: z.string().uuid().nullable().optional(),
  content: z.string().min(1, '메모 내용은 필수입니다').max(10000, '메모 내용은 10000자 이하여야 합니다'),
  tags: z.array(z.string().min(1).max(50)).default([]),
})

// CS 메모 업데이트 스키마 (부분 업데이트 허용)
export const csMemoUpdateSchema = z.object({
  content: z.string().min(1, '메모 내용은 필수입니다').max(10000, '메모 내용은 10000자 이하여야 합니다').optional(),
  tags: z.array(z.string().min(1).max(50)).optional(),
})

// CS 메모 필터 스키마
export const csMemoFilterSchema = z.object({
  orderId: z.string().uuid().optional(),
  tag: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
})

export type CsMemoCreateInput = z.infer<typeof csMemoCreateSchema>
export type CsMemoUpdateInput = z.infer<typeof csMemoUpdateSchema>
export type CsMemoFilterInput = z.infer<typeof csMemoFilterSchema>
