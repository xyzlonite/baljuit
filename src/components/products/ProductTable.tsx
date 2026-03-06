'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import type { Product } from '@/lib/db/queries/products'

// 가격 포맷팅
function formatPrice(price: string | null | undefined): string {
  if (!price) return '-'
  const num = parseFloat(price)
  if (isNaN(num)) return '-'
  return `${num.toLocaleString('ko-KR')}원`
}

// 마진율 계산
function calcMargin(costPrice: string | null | undefined, sellPrice: string | null | undefined): string {
  if (!costPrice || !sellPrice) return '-'
  const cost = parseFloat(costPrice)
  const sell = parseFloat(sellPrice)
  if (isNaN(cost) || isNaN(sell) || sell === 0) return '-'
  const margin = ((sell - cost) / sell) * 100
  return `${margin.toFixed(1)}%`
}

interface ProductTableProps {
  products: Product[]
  total: number
  page: number
  limit: number
}

export function ProductTable({ products, total, page, limit }: ProductTableProps) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const totalPages = Math.ceil(total / limit)

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value)
      const timer = setTimeout(() => {
        setSearch(value)
        const params = new URLSearchParams()
        if (value) params.set('search', value)
        params.set('page', '1')
        router.push(`/products?${params.toString()}`)
      }, 300)
      return () => clearTimeout(timer)
    },
    [router],
  )

  async function handleDeleteConfirm() {
    if (!deleteTarget) return

    setIsDeleting(true)
    setDeletingId(deleteTarget.id)
    try {
      const response = await fetch(`/api/products/${deleteTarget.id}`, { method: 'DELETE' })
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
      setDeletingId(null)
    }
  }

  function handlePageChange(newPage: number) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    params.set('page', newPage.toString())
    router.push(`/products?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
      {/* 삭제 확인 Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>상품 삭제</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-slate-900">&ldquo;{deleteTarget?.name}&rdquo;</span> 상품을 삭제하시겠습니까?
              <br />
              이 작업은 되돌릴 수 없습니다.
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

      {/* 검색 */}
      <div className="flex items-center gap-4">
        <Input
          placeholder="SKU 또는 상품명 검색..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="max-w-sm"
        />
        <span className="text-sm text-slate-500">총 {total}개</span>
      </div>

      {/* 테이블 */}
      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-12 text-center">
          <p className="text-slate-500">등록된 상품이 없습니다.</p>
          <p className="mt-1 text-sm text-slate-400">새 상품을 추가해 보세요.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-medium text-slate-600">SKU</TableHead>
                <TableHead className="font-medium text-slate-600">상품명</TableHead>
                <TableHead className="font-medium text-slate-600">공급업체</TableHead>
                <TableHead className="font-medium text-slate-600">공급가</TableHead>
                <TableHead className="font-medium text-slate-600">판매가</TableHead>
                <TableHead className="font-medium text-slate-600">마진율</TableHead>
                <TableHead className="text-right font-medium text-slate-600">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const margin = calcMargin(product.costPrice, product.sellPrice)
                const marginNum = parseFloat(margin)
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-mono text-slate-700">{product.sku}</TableCell>
                    <TableCell className="font-medium text-slate-900">{product.name}</TableCell>
                    <TableCell className="text-slate-500 text-xs">
                      {product.supplierId ? (
                        <Badge variant="outline" className="font-normal text-xs">공급업체 있음</Badge>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-slate-600">{formatPrice(product.costPrice)}</TableCell>
                    <TableCell className="text-slate-600">{formatPrice(product.sellPrice)}</TableCell>
                    <TableCell>
                      {margin !== '-' ? (
                        <Badge
                          variant={marginNum >= 30 ? 'default' : marginNum >= 10 ? 'success' : 'outline'}
                          className="font-normal"
                        >
                          {margin}
                        </Badge>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/products/${product.id}`)}
                        >
                          상세/수정
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setDeleteTarget({ id: product.id, name: product.name })}
                          disabled={deletingId === product.id}
                        >
                          삭제
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
          >
            이전
          </Button>
          <span className="text-sm text-slate-600">
            {page} / {totalPages} 페이지
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
          >
            다음
          </Button>
        </div>
      )}
    </div>
  )
}
