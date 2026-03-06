'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Supplier } from '@/lib/db/queries/suppliers'

interface SupplierTableProps {
  suppliers: Supplier[]
}

export function SupplierTable({ suppliers }: SupplierTableProps) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" 공급업체를 삭제하시겠습니까?`)) return

    setDeletingId(id)
    try {
      const response = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' })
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

  if (suppliers.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
        <p className="text-slate-500">등록된 공급업체가 없습니다.</p>
        <p className="mt-1 text-sm text-slate-400">새 공급업체를 추가해 보세요.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-slate-600">공급업체명</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">담당자</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">이메일</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">전화번호</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">메모</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">관리</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {suppliers.map((supplier) => (
            <tr key={supplier.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">{supplier.name}</td>
              <td className="px-4 py-3 text-slate-600">{supplier.contactName ?? '-'}</td>
              <td className="px-4 py-3 text-slate-600">{supplier.email ?? '-'}</td>
              <td className="px-4 py-3 text-slate-600">{supplier.phone ?? '-'}</td>
              <td className="max-w-[200px] truncate px-4 py-3 text-slate-600">
                {supplier.memo ? (
                  <Badge variant="outline" className="font-normal">
                    {supplier.memo.length > 30
                      ? `${supplier.memo.slice(0, 30)}...`
                      : supplier.memo}
                  </Badge>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-4 py-3 text-right">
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
                    onClick={() => handleDelete(supplier.id, supplier.name)}
                    disabled={deletingId === supplier.id}
                  >
                    {deletingId === supplier.id ? '삭제 중...' : '삭제'}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
