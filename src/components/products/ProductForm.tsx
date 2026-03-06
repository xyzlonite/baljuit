'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Product } from '@/lib/db/queries/products'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface ProductFormProps {
  // 수정 시 기존 데이터 전달, 생성 시 undefined
  product?: Product
  suppliers: Supplier[]
}

interface FormErrors {
  sku?: string
  name?: string
  costPrice?: string
  sellPrice?: string
}

export function ProductForm({ product, suppliers }: ProductFormProps) {
  const router = useRouter()
  const isEditing = !!product

  const [formData, setFormData] = useState({
    sku: product?.sku ?? '',
    name: product?.name ?? '',
    supplierId: product?.supplierId ?? '',
    costPrice: product?.costPrice ?? '',
    sellPrice: product?.sellPrice ?? '',
  })

  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // 입력 시 해당 필드 에러 초기화
    if (fieldErrors[name as keyof FormErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  // 숫자만 입력 허용 (가격 필드용)
  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    const numericValue = value.replace(/[^0-9]/g, '')
    setFormData((prev) => ({ ...prev, [name]: numericValue }))
    if (fieldErrors[name as keyof FormErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validate(): boolean {
    const errors: FormErrors = {}

    if (!formData.sku.trim()) {
      errors.sku = 'SKU를 입력해 주세요'
    }

    if (!formData.name.trim()) {
      errors.name = '상품명을 입력해 주세요'
    }

    if (formData.costPrice && isNaN(parseFloat(formData.costPrice))) {
      errors.costPrice = '올바른 금액을 입력해 주세요'
    }

    if (formData.sellPrice && isNaN(parseFloat(formData.sellPrice))) {
      errors.sellPrice = '올바른 금액을 입력해 주세요'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!validate()) return

    setIsSubmitting(true)

    try {
      const url = isEditing ? `/api/products/${product.id}` : '/api/products'
      const method = isEditing ? 'PUT' : 'POST'

      const payload = {
        sku: formData.sku.trim(),
        name: formData.name.trim(),
        supplierId: formData.supplierId || null,
        costPrice: formData.costPrice || null,
        sellPrice: formData.sellPrice || null,
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? '저장에 실패했습니다')
        return
      }

      router.push('/products')
      router.refresh()
    } catch {
      setError('저장 중 오류가 발생했습니다')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 전체 에러 알림 */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {error === '플랜 한도를 초과했습니다' ? (
              <div>
                <p className="font-medium">무료 플랜 한도 초과</p>
                <p className="mt-1">
                  무료 플랜은 상품을 최대 50개까지 등록할 수 있습니다. 더 많은 상품을
                  등록하려면 유료 플랜으로 업그레이드하세요.
                </p>
              </div>
            ) : (
              error
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* SKU (필수) */}
      <div className="space-y-2">
        <Label htmlFor="sku">
          SKU <span className="text-red-500">*</span>
        </Label>
        <Input
          id="sku"
          name="sku"
          value={formData.sku}
          onChange={handleChange}
          placeholder="예: PROD-001"
          required
          maxLength={100}
          disabled={isEditing}
          aria-invalid={!!fieldErrors.sku}
          aria-describedby={fieldErrors.sku ? 'sku-error' : undefined}
          className={fieldErrors.sku ? 'border-red-400 focus-visible:ring-red-400' : ''}
        />
        {isEditing && (
          <p className="text-xs text-slate-400">SKU는 수정할 수 없습니다</p>
        )}
        {fieldErrors.sku && (
          <p id="sku-error" className="text-xs text-red-500">{fieldErrors.sku}</p>
        )}
      </div>

      {/* 상품명 (필수) */}
      <div className="space-y-2">
        <Label htmlFor="name">
          상품명 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="상품명을 입력하세요"
          required
          maxLength={500}
          aria-invalid={!!fieldErrors.name}
          aria-describedby={fieldErrors.name ? 'name-error' : undefined}
          className={fieldErrors.name ? 'border-red-400 focus-visible:ring-red-400' : ''}
        />
        {fieldErrors.name && (
          <p id="name-error" className="text-xs text-red-500">{fieldErrors.name}</p>
        )}
      </div>

      {/* 공급업체 */}
      <div className="space-y-2">
        <Label htmlFor="supplierId">공급업체</Label>
        <Select
          value={formData.supplierId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, supplierId: value === '__none__' ? '' : value }))
          }
        >
          <SelectTrigger id="supplierId">
            <SelectValue placeholder="공급업체 선택 (선택사항)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">선택 안함</SelectItem>
            {suppliers.map((supplier) => (
              <SelectItem key={supplier.id} value={supplier.id}>
                {supplier.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-slate-400">공급업체가 없으면 먼저 공급업체를 등록해 주세요</p>
      </div>

      {/* 가격 입력 (나란히) */}
      <div className="grid grid-cols-2 gap-4">
        {/* 공급가 */}
        <div className="space-y-2">
          <Label htmlFor="costPrice">공급가 (원)</Label>
          <Input
            id="costPrice"
            name="costPrice"
            inputMode="numeric"
            value={formData.costPrice}
            onChange={handlePriceChange}
            placeholder="0"
            aria-invalid={!!fieldErrors.costPrice}
            aria-describedby={fieldErrors.costPrice ? 'costPrice-error' : undefined}
            className={fieldErrors.costPrice ? 'border-red-400 focus-visible:ring-red-400' : ''}
          />
          {fieldErrors.costPrice && (
            <p id="costPrice-error" className="text-xs text-red-500">{fieldErrors.costPrice}</p>
          )}
        </div>

        {/* 판매가 */}
        <div className="space-y-2">
          <Label htmlFor="sellPrice">판매가 (원)</Label>
          <Input
            id="sellPrice"
            name="sellPrice"
            inputMode="numeric"
            value={formData.sellPrice}
            onChange={handlePriceChange}
            placeholder="0"
            aria-invalid={!!fieldErrors.sellPrice}
            aria-describedby={fieldErrors.sellPrice ? 'sellPrice-error' : undefined}
            className={fieldErrors.sellPrice ? 'border-red-400 focus-visible:ring-red-400' : ''}
          />
          {fieldErrors.sellPrice && (
            <p id="sellPrice-error" className="text-xs text-red-500">{fieldErrors.sellPrice}</p>
          )}
        </div>
      </div>

      {/* 마진율 미리보기 */}
      {formData.costPrice && formData.sellPrice && (
        <div className="rounded-md bg-slate-50 px-4 py-3 text-sm text-slate-600">
          마진율:{' '}
          <span className="font-medium text-slate-900">
            {(() => {
              const cost = parseFloat(formData.costPrice)
              const sell = parseFloat(formData.sellPrice)
              if (!isNaN(cost) && !isNaN(sell) && sell > 0) {
                return `${(((sell - cost) / sell) * 100).toFixed(1)}%`
              }
              return '-'
            })()}
          </span>
        </div>
      )}

      {/* 버튼 */}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : isEditing ? '수정 완료' : '상품 추가'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/products')}
          disabled={isSubmitting}
        >
          취소
        </Button>
      </div>
    </form>
  )
}
