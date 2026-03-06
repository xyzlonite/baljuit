'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface SupplierFormProps {
  // 수정 시 기존 데이터 전달, 생성 시 undefined
  supplier?: Supplier
}

interface FormErrors {
  name?: string
  email?: string
  phone?: string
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
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // 입력 시 해당 필드 에러 초기화
    if (fieldErrors[name as keyof FormErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  // 전화번호 자동 포맷팅
  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    let formatted = raw
    if (raw.length >= 7) {
      if (raw.startsWith('02')) {
        // 서울 지역번호 02
        formatted =
          raw.length <= 9
            ? `${raw.slice(0, 2)}-${raw.slice(2, 5)}-${raw.slice(5)}`
            : `${raw.slice(0, 2)}-${raw.slice(2, 6)}-${raw.slice(6, 10)}`
      } else {
        formatted =
          raw.length <= 10
            ? `${raw.slice(0, 3)}-${raw.slice(3, 6)}-${raw.slice(6)}`
            : `${raw.slice(0, 3)}-${raw.slice(3, 7)}-${raw.slice(7, 11)}`
      }
    } else if (raw.length >= 4) {
      formatted = `${raw.slice(0, 3)}-${raw.slice(3)}`
    }
    setFormData((prev) => ({ ...prev, phone: formatted }))
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }))
    }
  }

  function validate(): boolean {
    const errors: FormErrors = {}

    if (!formData.name.trim()) {
      errors.name = '공급업체명을 입력해 주세요'
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '올바른 이메일 형식을 입력해 주세요'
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
      const url = isEditing ? `/api/suppliers/${supplier.id}` : '/api/suppliers'
      const method = isEditing ? 'PUT' : 'POST'

      // 빈 문자열은 null로 변환
      const payload = {
        name: formData.name.trim(),
        contactName: formData.contactName.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        memo: formData.memo.trim() || null,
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
      {/* 전체 에러 알림 */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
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
          </AlertDescription>
        </Alert>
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
          placeholder="예: 주식회사 한국물산"
          required
          maxLength={255}
          aria-invalid={!!fieldErrors.name}
          aria-describedby={fieldErrors.name ? 'name-error' : undefined}
          className={fieldErrors.name ? 'border-red-400 focus-visible:ring-red-400' : ''}
        />
        {fieldErrors.name && (
          <p id="name-error" className="text-xs text-red-500">{fieldErrors.name}</p>
        )}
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
          placeholder="example@company.com"
          maxLength={255}
          aria-invalid={!!fieldErrors.email}
          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          className={fieldErrors.email ? 'border-red-400 focus-visible:ring-red-400' : ''}
        />
        {fieldErrors.email && (
          <p id="email-error" className="text-xs text-red-500">{fieldErrors.email}</p>
        )}
      </div>

      {/* 전화번호 */}
      <div className="space-y-2">
        <Label htmlFor="phone">전화번호</Label>
        <Input
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handlePhoneChange}
          placeholder="010-0000-0000"
          maxLength={20}
          inputMode="tel"
          aria-invalid={!!fieldErrors.phone}
          aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
          className={fieldErrors.phone ? 'border-red-400 focus-visible:ring-red-400' : ''}
        />
        {fieldErrors.phone && (
          <p id="phone-error" className="text-xs text-red-500">{fieldErrors.phone}</p>
        )}
      </div>

      {/* 메모 */}
      <div className="space-y-2">
        <Label htmlFor="memo">메모</Label>
        <Textarea
          id="memo"
          name="memo"
          value={formData.memo}
          onChange={handleChange}
          placeholder="공급업체에 대한 메모를 입력하세요 (결제 조건, 배송 정보 등)"
          rows={4}
          className="resize-none"
        />
        <p className="text-xs text-slate-400">{formData.memo.length} / 1000자</p>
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
