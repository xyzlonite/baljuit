'use client'

import { useState } from 'react'
import { CsMemoForm } from './CsMemoForm'
import type { CsMemo } from '@/lib/db/queries/cs-memos'

interface CsMemoListProps {
  memos: CsMemo[]
  onUpdate: (id: string, data: { content?: string; tags?: string[] }) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function CsMemoList({ memos, onUpdate, onDelete }: CsMemoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleUpdate = async (id: string, data: { content: string; tags: string[] }) => {
    await onUpdate(id, data)
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 메모를 삭제하시겠습니까?')) return
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  if (memos.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        등록된 CS 메모가 없습니다
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {memos.map((memo) => (
        <li key={memo.id} className="rounded-lg border border-slate-200 bg-white p-4">
          {editingId === memo.id ? (
            <CsMemoForm
              initialData={memo}
              onSubmit={(data) => handleUpdate(memo.id, data)}
              onCancel={() => setEditingId(null)}
              submitLabel="수정 완료"
            />
          ) : (
            <div className="flex flex-col gap-2">
              {/* 날짜 및 주문 링크 */}
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>{new Date(memo.createdAt).toLocaleString('ko-KR')}</span>
                {memo.orderId && (
                  <a
                    href={`/orders/${memo.orderId}`}
                    className="text-blue-600 hover:underline"
                  >
                    주문 보기
                  </a>
                )}
              </div>

              {/* 내용 미리보기 (3줄 제한) */}
              <p className="line-clamp-3 text-sm text-slate-800 whitespace-pre-wrap">{memo.content}</p>

              {/* 태그 chips */}
              {memo.tags && memo.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {memo.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* 수정/삭제 버튼 */}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditingId(memo.id)}
                  className="text-xs text-slate-600 hover:text-slate-900"
                >
                  수정
                </button>
                <button
                  onClick={() => handleDelete(memo.id)}
                  disabled={deletingId === memo.id}
                  className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  {deletingId === memo.id ? '삭제 중...' : '삭제'}
                </button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
