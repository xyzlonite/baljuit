'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { CsMemoList } from '@/components/cs-memos/CsMemoList'
import { CsMemoForm } from '@/components/cs-memos/CsMemoForm'
import type { CsMemo } from '@/lib/db/queries/cs-memos'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Search, X } from 'lucide-react'

interface CsMemoPageClientProps {
  initialMemos: CsMemo[]
  allTags: string[]
  currentTag?: string
  currentStartDate?: string
  currentEndDate?: string
}

export function CsMemoPageClient({
  initialMemos,
  allTags,
  currentTag,
  currentStartDate,
  currentEndDate,
}: CsMemoPageClientProps) {
  const router = useRouter()
  const [memos, setMemos] = useState<CsMemo[]>(initialMemos)
  const [showNewForm, setShowNewForm] = useState(false)
  const [selectedTag, setSelectedTag] = useState(currentTag ?? '')
  const [startDate, setStartDate] = useState(currentStartDate ?? '')
  const [endDate, setEndDate] = useState(currentEndDate ?? '')
  const [searchQuery, setSearchQuery] = useState('')

  // 로컬 검색 필터 적용
  const filteredMemos = memos.filter((memo) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const inContent = memo.content.toLowerCase().includes(query)
      const inTags = memo.tags?.some((t) => t.toLowerCase().includes(query))
      if (!inContent && !inTags) return false
    }
    return true
  })

  // URL 필터 적용
  const applyFilters = () => {
    const params = new URLSearchParams()
    if (selectedTag) params.set('tag', selectedTag)
    if (startDate) params.set('startDate', startDate)
    if (endDate) params.set('endDate', endDate)
    router.push(`/cs-memos?${params.toString()}`)
  }

  // 필터 초기화
  const resetFilters = () => {
    setSelectedTag('')
    setStartDate('')
    setEndDate('')
    setSearchQuery('')
    router.push('/cs-memos')
  }

  // 태그 클릭으로 필터 적용
  const handleTagClick = (tag: string) => {
    if (selectedTag === tag) {
      setSelectedTag('')
      router.push('/cs-memos')
    } else {
      setSelectedTag(tag)
      const params = new URLSearchParams()
      params.set('tag', tag)
      router.push(`/cs-memos?${params.toString()}`)
    }
  }

  // 메모 생성
  const handleCreate = useCallback(async (data: { content: string; tags: string[] }) => {
    const res = await fetch('/api/cs-memos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: data.content, tags: data.tags }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error ?? 'CS 메모 생성에 실패했습니다')
    }
    const newMemo: CsMemo = await res.json()
    setMemos((prev) => [newMemo, ...prev])
    setShowNewForm(false)
  }, [])

  // 메모 수정
  const handleUpdate = useCallback(async (id: string, data: { content?: string; tags?: string[] }) => {
    const res = await fetch(`/api/cs-memos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error ?? 'CS 메모 수정에 실패했습니다')
    }
    const updated: CsMemo = await res.json()
    setMemos((prev) => prev.map((m) => (m.id === id ? updated : m)))
  }, [])

  // 메모 삭제
  const handleDelete = useCallback(async (id: string) => {
    const res = await fetch(`/api/cs-memos/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error ?? 'CS 메모 삭제에 실패했습니다')
    }
    setMemos((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const hasActiveFilters = selectedTag || startDate || endDate || searchQuery

  return (
    <div className="flex flex-col gap-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CS 메모</h1>
          <p className="mt-1 text-sm text-slate-500">
            {filteredMemos.length}개의 메모
            {hasActiveFilters && ' (필터 적용됨)'}
          </p>
        </div>
        <Button onClick={() => setShowNewForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          새 메모
        </Button>
      </div>

      {/* 검색 + 필터 */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        {/* 검색 */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="메모 내용 또는 태그 검색..."
            className="pl-9"
          />
        </div>

        {/* 날짜 + 태그 필터 */}
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedTag} onValueChange={setSelectedTag}>
            <SelectTrigger className="h-8 w-36 text-xs">
              <SelectValue placeholder="태그 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체 태그</SelectItem>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">시작일</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">종료일</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={applyFilters} className="h-8 text-xs">
              서버 검색
            </Button>
            {hasActiveFilters && (
              <Button size="sm" variant="ghost" onClick={resetFilters} className="h-8 gap-1 text-xs text-slate-500">
                <X className="h-3 w-3" />
                초기화
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 메모 목록 */}
      <CsMemoList
        memos={filteredMemos}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        activeTag={selectedTag}
        onTagClick={handleTagClick}
      />

      {/* 새 메모 Dialog */}
      <Dialog open={showNewForm} onOpenChange={setShowNewForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>새 CS 메모</DialogTitle>
          </DialogHeader>
          <CsMemoForm
            onSubmit={handleCreate}
            onCancel={() => setShowNewForm(false)}
            submitLabel="메모 추가"
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
