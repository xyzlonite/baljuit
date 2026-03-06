'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { CsMemoList } from '@/components/cs-memos/CsMemoList'
import { CsMemoForm } from '@/components/cs-memos/CsMemoForm'
import type { CsMemo } from '@/lib/db/queries/cs-memos'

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

  // 필터 적용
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
    router.push('/cs-memos')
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

  return (
    <div className="flex flex-col gap-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">CS 메모</h1>
        <button
          onClick={() => setShowNewForm(true)}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          새 메모
        </button>
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">태그</label>
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 text-sm"
          >
            <option value="">전체</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">시작일</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">종료일</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={applyFilters}
            className="rounded bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800"
          >
            적용
          </button>
          <button
            onClick={resetFilters}
            className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50"
          >
            초기화
          </button>
        </div>
      </div>

      {/* 새 메모 모달 */}
      {showNewForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">새 CS 메모</h2>
            <CsMemoForm
              onSubmit={handleCreate}
              onCancel={() => setShowNewForm(false)}
              submitLabel="메모 추가"
            />
          </div>
        </div>
      )}

      {/* 메모 목록 */}
      <CsMemoList memos={memos} onUpdate={handleUpdate} onDelete={handleDelete} />
    </div>
  )
}
