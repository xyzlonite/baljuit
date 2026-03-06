'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface SupplierFormProps {
  // 수정 시 기존 데이터 전달, 생성 시 undefined
  supplier?: Supplier
}

export function SupplierForm({ supplier }: SupplierFormProps) {
  const router = useRouter()
  const isEditing = !!supplier

  const [formData, setFormData] = useState({
    name: supplier?.name ?? '',
    contactName: supplier?.contactName ?? '',
    email: supplier?.email ?? '',
    phone: supplier?.phone ?? '',
    memo: supplier?.memo ?? '',
  })

  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const url = isEditing ? `/api/suppliers/${supplier.id}` : '/api/suppliers'
      const method = isEditing ? 'PUT' : 'POST'

      // 빈 문자열은 null로 변환
      const payload = {
        name: formData.name,
        contactName: formData.contactName || null,
        email: formData.email || null,
        phone: formData.phone || null,
        memo: formData.memo || null,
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

      router.push('/suppliers')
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
                무료 플랜은 공급업체를 최대 3개까지 등록할 수 있습니다. 더 많은 공급업체를
                등록하려면 유료 플랜으로 업그레이드하세요.
              </p>
            </div>
          ) : (
            error
          )}
        </div>
      )}

      {/* 공급업체명 (필수) */}
      <div className="space-y-2">
        <Label htmlFor="name">
          공급업체명 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="공급업체 이름을 입력하세요"
          required
          maxLength={255}
        />
      </div>

      {/* 담당자 */}
      <div className="space-y-2">
        <Label htmlFor="contactName">담당자</Label>
        <Input
          id="contactName"
          name="contactName"
          value={formData.contactName}
          onChange={handleChange}
          placeholder="담당자 이름"
          maxLength={100}
        />
      </div>

      {/* 이메일 */}
      <div className="space-y-2">
        <Label htmlFor="email">이메일</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="example@email.com"
          maxLength={255}
        />
      </div>

      {/* 전화번호 */}
      <div className="space-y-2">
        <Label htmlFor="phone">전화번호</Label>
        <Input
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="010-0000-0000"
          maxLength={50}
        />
      </div>

      {/* 메모 */}
      <div className="space-y-2">
        <Label htmlFor="memo">메모</Label>
        <textarea
          id="memo"
          name="memo"
          value={formData.memo}
          onChange={handleChange}
          placeholder="공급업체에 대한 메모를 입력하세요"
          rows={4}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>

      {/* 버튼 */}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : isEditing ? '수정 완료' : '공급업체 추가'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/suppliers')}
          disabled={isSubmitting}
        >
          취소
        </Button>
      </div>
    </form>
  )
}
