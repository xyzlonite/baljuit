'use client'

import { useState } from 'react'
import { CsMemoForm } from './CsMemoForm'
import type { CsMemo } from '@/lib/db/queries/cs-memos'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Pencil, Trash2, Loader2, FileText, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'

interface CsMemoListProps {
  memos: CsMemo[]
  onUpdate: (id: string, data: { content?: string; tags?: string[] }) => Promise<void>
  onDelete: (id: string) => Promise<void>
  activeTag?: string
  onTagClick?: (tag: string) => void
}

// 태그 해시 기반 색상
function getTagColor(tag: string): string {
  const colors = [
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800',
    'bg-purple-100 text-purple-800',
    'bg-orange-100 text-orange-800',
    'bg-pink-100 text-pink-800',
    'bg-teal-100 text-teal-800',
  ]
  let hash = 0
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function CsMemoList({ memos, onUpdate, onDelete, activeTag, onTagClick }: CsMemoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleUpdate = async (id: string, data: { content: string; tags: string[] }) => {
    await onUpdate(id, data)
    setEditingId(null)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return
    setDeletingId(deleteTargetId)
    try {
      await onDelete(deleteTargetId)
      setDeleteTargetId(null)
    } finally {
      setDeletingId(null)
    }
  }

  if (memos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <FileText className="mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm font-medium text-slate-500">
          {activeTag ? `"${activeTag}" 태그의 메모가 없습니다` : '등록된 CS 메모가 없습니다'}
        </p>
        <p className="mt-1 text-xs text-slate-400">새 메모 버튼으로 메모를 추가하세요</p>
      </div>
    )
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {memos.map((memo) => (
          <li key={memo.id}>
            <Card>
              {editingId === memo.id ? (
                <CardContent className="pt-4">
                  <CsMemoForm
                    initialData={memo}
                    onSubmit={(data) => handleUpdate(memo.id, data)}
                    onCancel={() => setEditingId(null)}
                    submitLabel="수정 완료"
                  />
                </CardContent>
              ) : (
                <>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      <time dateTime={memo.createdAt.toISOString()}>
                        {formatDistanceToNow(memo.createdAt, { addSuffix: true, locale: ko })}
                      </time>
                      <span className="text-slate-300">·</span>
                      <span>{new Date(memo.createdAt).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' })}</span>
                      {memo.orderId && (
                        <>
                          <span className="text-slate-300">·</span>
                          <a
                            href={`/orders/${memo.orderId}`}
                            className="text-blue-500 hover:text-blue-700 hover:underline"
                          >
                            주문 보기
                          </a>
                        </>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="py-2">
                    {/* 내용 (3줄 제한, 클릭으로 확장 가능) */}
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                      {memo.content}
                    </p>

                    {/* 태그 */}
                    {memo.tags && memo.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {memo.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onTagClick?.(tag)}
                            className={`inline-flex cursor-pointer items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${getTagColor(tag)} ${activeTag === tag ? 'ring-2 ring-offset-1 ring-current' : ''}`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="justify-end gap-1 pt-1 pb-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingId(memo.id)}
                      className="h-7 gap-1 text-xs text-slate-500 hover:text-slate-900"
                    >
                      <Pencil className="h-3 w-3" />
                      수정
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTargetId(memo.id)}
                      className="h-7 gap-1 text-xs text-red-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      삭제
                    </Button>
                  </CardFooter>
                </>
              )}
            </Card>
          </li>
        ))}
      </ul>

      {/* 삭제 확인 Dialog */}
      <Dialog open={!!deleteTargetId} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>메모 삭제</DialogTitle>
            <DialogDescription>
              이 CS 메모를 삭제하시겠습니까? 삭제 후에는 복구할 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTargetId(null)}
              disabled={!!deletingId}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={!!deletingId}
            >
              {deletingId && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
