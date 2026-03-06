'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Product } from '@/lib/db/queries/products'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface ProductFormProps {
  // 수정 시 기존 데이터 전달, 생성 시 undefined
  product?: Product
  suppliers: Supplier[]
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
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const url = isEditing ? `/api/products/${product.id}` : '/api/products'
      const method = isEditing ? 'PUT' : 'POST'

      const payload = {
        sku: formData.sku,
        name: formData.name,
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
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error === '플랜 한도를 초과했습니다' ? (
            <div>
              <p className="font-medium">무료 플랜 한도 초과</p>
              <p className="mt-1">
                무료 플랜은 상품을 최대 50개까지 등록할 수 있습니다. 더 많은 상품을 등록하려면
                유료 플랜으로 업그레이드하세요.
              </p>
            </div>
          ) : (
            error
          )}
        </div>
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
        />
        {isEditing && (
          <p className="text-xs text-slate-400">SKU는 수정할 수 없습니다</p>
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
        />
      </div>

      {/* 공급업체 */}
      <div className="space-y-2">
        <Label htmlFor="supplierId">공급업체</Label>
        <select
          id="supplierId"
          name="supplierId"
          value={formData.supplierId}
          onChange={handleChange}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="">공급업체 선택 (선택사항)</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name}
            </option>
          ))}
        </select>
      </div>

      {/* 공급가 */}
      <div className="space-y-2">
        <Label htmlFor="costPrice">공급가 (원)</Label>
        <Input
          id="costPrice"
          name="costPrice"
          type="number"
          min="0"
          step="1"
          value={formData.costPrice}
          onChange={handleChange}
          placeholder="0"
        />
      </div>

      {/* 판매가 */}
      <div className="space-y-2">
        <Label htmlFor="sellPrice">판매가 (원)</Label>
        <Input
          id="sellPrice"
          name="sellPrice"
          type="number"
          min="0"
          step="1"
          value={formData.sellPrice}
          onChange={handleChange}
          placeholder="0"
        />
      </div>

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
