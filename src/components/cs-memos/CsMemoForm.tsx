'use client'

import { useState } from 'react'
import { TagInput } from './TagInput'
import type { CsMemo } from '@/lib/db/queries/cs-memos'

interface CsMemoFormProps {
  orderId?: string | null
  initialData?: Partial<CsMemo>
  onSubmit: (data: { content: string; tags: string[] }) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}

export function CsMemoForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = '저장',
}: CsMemoFormProps) {
  const [content, setContent] = useState(initialData?.content ?? '')
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) {
      setError('메모 내용을 입력해 주세요')
      return
    }

    setLoading(true)
    setError(null)
    try {
      await onSubmit({ content: content.trim(), tags })
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          메모 내용 <span className="text-red-500">*</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="CS 메모 내용을 입력하세요"
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          disabled={loading}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">태그</label>
        <TagInput tags={tags} onChange={setTags} disabled={loading} />
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            취소
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '저장 중...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
