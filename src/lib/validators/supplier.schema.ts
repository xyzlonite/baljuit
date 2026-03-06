import { z } from 'zod'

// 공급업체 생성/수정 입력 스키마
export const supplierInputSchema = z.object({
  name: z
    .string()
    .min(1, '공급업체 이름은 필수입니다')
    .max(255, '공급업체 이름은 255자 이하여야 합니다'),
  contactName: z
    .string()
    .max(100, '담당자 이름은 100자 이하여야 합니다')
    .nullable()
    .optional(),
  email: z
    .string()
    .email('올바른 이메일 형식이 아닙니다')
    .max(255, '이메일은 255자 이하여야 합니다')
    .nullable()
    .optional(),
  phone: z
    .string()
    .max(50, '전화번호는 50자 이하여야 합니다')
    .nullable()
    .optional(),
  memo: z.string().nullable().optional(),
})

// 공급업체 업데이트 스키마 (부분 업데이트 허용)
export const supplierUpdateSchema = supplierInputSchema.partial()

export type SupplierInput = z.infer<typeof supplierInputSchema>
export type SupplierUpdateInput = z.infer<typeof supplierUpdateSchema>
