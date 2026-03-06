'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import type { ChannelProductMapping } from '@/lib/db/queries/products'

// 지원 채널 목록
const CHANNELS = [
  { value: 'smartstore', label: '스마트스토어' },
  { value: 'coupang', label: '쿠팡' },
  { value: 'gmarket', label: 'G마켓' },
  { value: '11st', label: '11번가' },
  { value: 'auction', label: '옥션' },
]

interface ChannelMappingFormProps {
  productId: string
  mappings: ChannelProductMapping[]
}

export function ChannelMappingForm({ productId, mappings }: ChannelMappingFormProps) {
  const router = useRouter()
  const [formData, setFormData] = useState({
    channel: 'smartstore',
    channelProductId: '',
    channelProductName: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const payload = {
        channel: formData.channel,
        channelProductId: formData.channelProductId,
        channelProductName: formData.channelProductName || null,
      }

      const response = await fetch(`/api/products/${productId}/mappings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? '매핑 추가에 실패했습니다')
        return
      }

      // 폼 초기화
      setFormData({ channel: 'smartstore', channelProductId: '', channelProductName: '' })
      router.refresh()
    } catch {
      setError('저장 중 오류가 발생했습니다')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDeleteMapping(mappingId: string) {
    if (!confirm('이 채널 매핑을 삭제하시겠습니까?')) return

    setDeletingId(mappingId)
    try {
      const response = await fetch(`/api/products/${productId}/mappings/${mappingId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const data = await response.json()
        alert(data.error ?? '삭제에 실패했습니다')
        return
      }
      router.refresh()
    } catch {
      alert('삭제 중 오류가 발생했습니다')
    } finally {
      setDeletingId(null)
    }
  }

  const channelLabel = (channel: string) =>
    CHANNELS.find((c) => c.value === channel)?.label ?? channel

  return (
    <div className="space-y-6">
      {/* 기존 매핑 목록 */}
      {mappings.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-slate-700">등록된 채널 매핑</h3>
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {mappings.map((mapping) => (
              <div key={mapping.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{channelLabel(mapping.channel)}</Badge>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {mapping.channelProductName}
                    </p>
                    {mapping.channelProductId && (
                      <p className="text-xs text-slate-500">ID: {mapping.channelProductId}</p>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => handleDeleteMapping(mapping.id)}
                  disabled={deletingId === mapping.id}
                >
                  {deletingId === mapping.id ? '삭제 중...' : '삭제'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">등록된 채널 매핑이 없습니다.</p>
      )}

      {/* 새 매핑 추가 폼 */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-sm font-medium text-slate-700">채널 매핑 추가</h3>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 채널 선택 */}
          <div className="space-y-2">
            <Label htmlFor="channel">
              채널 <span className="text-red-500">*</span>
            </Label>
            <select
              id="channel"
              name="channel"
              value={formData.channel}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              required
            >
              {CHANNELS.map((ch) => (
                <option key={ch.value} value={ch.value}>
                  {ch.label}
                </option>
              ))}
            </select>
          </div>

          {/* 채널 상품 ID (필수) */}
          <div className="space-y-2">
            <Label htmlFor="channelProductId">
              채널 상품 ID <span className="text-red-500">*</span>
            </Label>
            <Input
              id="channelProductId"
              name="channelProductId"
              value={formData.channelProductId}
              onChange={handleChange}
              placeholder="채널에서 부여된 상품 ID"
              required
              maxLength={255}
            />
          </div>

          {/* 채널 상품명 (선택) */}
          <div className="space-y-2">
            <Label htmlFor="channelProductName">채널 상품명 (선택)</Label>
            <Input
              id="channelProductName"
              name="channelProductName"
              value={formData.channelProductName}
              onChange={handleChange}
              placeholder="채널에서 표시되는 상품명"
              maxLength={500}
            />
          </div>

          <Button type="submit" disabled={isSubmitting} size="sm">
            {isSubmitting ? '추가 중...' : '매핑 추가'}
          </Button>
        </form>
      </div>
    </div>
  )
}
