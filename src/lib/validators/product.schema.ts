import { z } from 'zod'

// 가격 검증 헬퍼: null/undefined 허용하되 값이 있으면 0 이상이어야 함
const priceSchema = z
  .string()
  .refine(
    (val) => {
      if (val === '' || val === null || val === undefined) return true
      const num = parseFloat(val)
      return !isNaN(num) && num >= 0
    },
    { message: '가격은 0 이상이어야 합니다' },
  )
  .nullable()
  .optional()

// 상품 생성/수정 입력 스키마 (스키마 컬럼명: costPrice, sellPrice 사용)
export const productInputSchema = z.object({
  sku: z
    .string()
    .min(1, 'SKU는 필수입니다')
    .max(100, 'SKU는 100자 이하여야 합니다'),
  name: z
    .string()
    .min(1, '상품명은 필수입니다')
    .max(500, '상품명은 500자 이하여야 합니다'),
  supplierId: z.string().uuid('올바른 공급업체 ID가 아닙니다').nullable().optional(),
  costPrice: priceSchema,
  sellPrice: priceSchema,
})

// 상품 업데이트 스키마 (부분 업데이트 허용)
export const productUpdateSchema = productInputSchema.partial()

// 채널 매핑 생성 스키마
export const channelMappingInputSchema = z.object({
  channel: z.enum(['smartstore', 'coupang', 'gmarket', '11st', 'auction'], {
    errorMap: () => ({ message: '올바른 채널을 선택해주세요' }),
  }),
  channelProductName: z
    .string()
    .max(500, '채널 상품명은 500자 이하여야 합니다')
    .nullable()
    .optional(),
  channelProductId: z
    .string()
    .min(1, '채널 상품 ID는 필수입니다')
    .max(255, '채널 상품 ID는 255자 이하여야 합니다'),
})

export type ProductInput = z.infer<typeof productInputSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type ChannelMappingInput = z.infer<typeof channelMappingInputSchema>
