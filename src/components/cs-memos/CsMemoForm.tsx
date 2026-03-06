'use client'

import { useState } from 'react'
import { TagInput } from './TagInput'
import type { CsMemo } from '@/lib/db/queries/cs-memos'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'

const MAX_CONTENT_LENGTH = 2000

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

  const charCount = content.length
  const isOverLimit = charCount > MAX_CONTENT_LENGTH

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="memo-content">
            메모 내용 <span className="text-red-500">*</span>
          </Label>
          <span className={`text-xs ${isOverLimit ? 'text-red-500' : 'text-slate-400'}`}>
            {charCount} / {MAX_CONTENT_LENGTH}
          </span>
        </div>
        <Textarea
          id="memo-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          placeholder="CS 메모 내용을 입력하세요"
          disabled={loading}
          className={isOverLimit ? 'border-red-500 focus-visible:ring-red-500' : ''}
        />
      </div>

      <div className="space-y-1.5">
        <Label>태그</Label>
        <TagInput tags={tags} onChange={setTags} disabled={loading} />
        <p className="text-xs text-slate-400">Enter 또는 쉼표로 태그를 추가하세요</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            취소
          </Button>
        )}
        <Button
          type="submit"
          disabled={loading || isOverLimit}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? '저장 중...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
