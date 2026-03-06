'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import type { Product } from '@/lib/db/queries/products'

// 채널 이름 한글 매핑
const CHANNEL_LABELS: Record<string, string> = {
  smartstore: '스마트스토어',
  coupang: '쿠팡',
  gmarket: 'G마켓',
  '11st': '11번가',
  auction: '옥션',
}

// 가격 포맷팅
function formatPrice(price: string | null | undefined): string {
  if (!price) return '-'
  const num = parseFloat(price)
  if (isNaN(num)) return '-'
  return `${num.toLocaleString('ko-KR')}원`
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
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const totalPages = Math.ceil(total / limit)

  // 검색 디바운스 처리
  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value)
    const timer = setTimeout(() => {
      setSearch(value)
      // 검색 시 URL 파라미터 업데이트
      const params = new URLSearchParams()
      if (value) params.set('search', value)
      params.set('page', '1')
      router.push(`/products?${params.toString()}`)
    }, 300)
    return () => clearTimeout(timer)
  }, [router])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" 상품을 삭제하시겠습니까?`)) return

    setDeletingId(id)
    try {
      const response = await fetch(`/api/products/${id}`, { method: 'DELETE' })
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

  function handlePageChange(newPage: number) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    params.set('page', newPage.toString())
    router.push(`/products?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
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
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
          <p className="text-slate-500">등록된 상품이 없습니다.</p>
          <p className="mt-1 text-sm text-slate-400">새 상품을 추가해 보세요.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">SKU</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">상품명</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">공급가</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">판매가</th>
                <th className="px-4 py-3 text-right font-medium text-slate-600">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-slate-700">{product.sku}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{product.name}</td>
                  <td className="px-4 py-3 text-slate-600">{formatPrice(product.costPrice)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatPrice(product.sellPrice)}</td>
                  <td className="px-4 py-3 text-right">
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
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deletingId === product.id}
                      >
                        {deletingId === product.id ? '삭제 중...' : '삭제'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
