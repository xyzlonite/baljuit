'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface SupplierTableProps {
  suppliers: Supplier[]
}

export function SupplierTable({ suppliers }: SupplierTableProps) {
  const router = useRouter()
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDeleteConfirm() {
    if (!deleteTarget) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/suppliers/${deleteTarget.id}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json()
        alert(data.error ?? '삭제에 실패했습니다')
        return
      }
      setDeleteTarget(null)
      router.refresh()
    } catch {
      alert('삭제 중 오류가 발생했습니다')
    } finally {
      setIsDeleting(false)
    }
  }

  if (suppliers.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-12 text-center">
        <p className="text-slate-500">등록된 공급업체가 없습니다.</p>
        <p className="mt-1 text-sm text-slate-400">새 공급업체를 추가해 보세요.</p>
      </div>
    )
  }

  return (
    <>
      {/* 삭제 확인 Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>공급업체 삭제</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-slate-900">&ldquo;{deleteTarget?.name}&rdquo;</span> 공급업체를 삭제하시겠습니까?
              <br />
              연결된 상품은 공급업체 정보가 제거됩니다. 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? '삭제 중...' : '삭제'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="rounded-lg border border-slate-200 bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="font-medium text-slate-600">공급업체명</TableHead>
              <TableHead className="font-medium text-slate-600">담당자</TableHead>
              <TableHead className="font-medium text-slate-600">연락처</TableHead>
              <TableHead className="font-medium text-slate-600">메모</TableHead>
              <TableHead className="text-right font-medium text-slate-600">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell className="font-medium text-slate-900">{supplier.name}</TableCell>
                <TableCell className="text-slate-600">{supplier.contactName ?? '-'}</TableCell>
                <TableCell>
                  <div className="space-y-0.5">
                    {supplier.email ? (
                      <a
                        href={`mailto:${supplier.email}`}
                        className="block text-sm text-blue-600 hover:underline"
                      >
                        {supplier.email}
                      </a>
                    ) : null}
                    {supplier.phone ? (
                      <a
                        href={`tel:${supplier.phone}`}
                        className="block text-sm text-slate-600 hover:text-slate-900"
                      >
                        {supplier.phone}
                      </a>
                    ) : null}
                    {!supplier.email && !supplier.phone && (
                      <span className="text-slate-400 text-sm">-</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="max-w-[220px]">
                  {supplier.memo ? (
                    <span
                      className="block truncate text-sm text-slate-600"
                      title={supplier.memo}
                    >
                      {supplier.memo}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-sm">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/suppliers/${supplier.id}`)}
                    >
                      수정
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setDeleteTarget({ id: supplier.id, name: supplier.name })}
                    >
                      삭제
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
