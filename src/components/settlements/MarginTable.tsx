'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ArrowUpDown } from 'lucide-react'
import { useState } from 'react'

interface Product {
  productName: string
  sku: string
  revenue: number
  cost: number
  margin: number
  marginRate: number | null
}

interface MarginTableProps {
  products: Product[]
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

type SortKey = 'marginRate' | 'margin' | 'revenue'

// @MX:NOTE: 상품별 마진 테이블 - 마진율 Progress Bar 시각화, 정렬 기능
export default function MarginTable({ products }: MarginTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('marginRate')
  const [sortAsc, setSortAsc] = useState(false)

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
        이번 달 판매 데이터가 없습니다.
      </div>
    )
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev)
    } else {
      setSortKey(key)
      setSortAsc(false)
    }
  }

  const sorted = [...products].sort((a, b) => {
    const aVal = sortKey === 'marginRate' ? (a.marginRate ?? -Infinity) : a[sortKey]
    const bVal = sortKey === 'marginRate' ? (b.marginRate ?? -Infinity) : b[sortKey]
    return sortAsc ? aVal - bVal : bVal - aVal
  })

  // 마진율 최댓값 (Progress Bar 기준)
  const maxAbsMarginRate = Math.max(
    ...products.map((p) => Math.abs(p.marginRate ?? 0)),
    1,
  )

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>상품명</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead
              className="text-right cursor-pointer select-none hover:text-slate-900"
              onClick={() => handleSort('revenue')}
            >
              <span className="flex items-center justify-end gap-1">
                판매가
                <ArrowUpDown className="h-3 w-3" />
              </span>
            </TableHead>
            <TableHead className="text-right">공급가</TableHead>
            <TableHead
              className="text-right cursor-pointer select-none hover:text-slate-900"
              onClick={() => handleSort('margin')}
            >
              <span className="flex items-center justify-end gap-1">
                마진(원)
                <ArrowUpDown className="h-3 w-3" />
              </span>
            </TableHead>
            <TableHead
              className="cursor-pointer select-none hover:text-slate-900 min-w-[160px]"
              onClick={() => handleSort('marginRate')}
            >
              <span className="flex items-center gap-1">
                마진율(%)
                <ArrowUpDown className="h-3 w-3" />
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((product, index) => {
            const isNegative = product.marginRate !== null && product.marginRate < 0
            const barWidth =
              product.marginRate !== null
                ? (Math.abs(product.marginRate) / maxAbsMarginRate) * 100
                : 0

            return (
              <TableRow key={`${product.sku}-${index}`}>
                <TableCell className="font-medium text-slate-900 max-w-[200px] truncate">
                  {product.productName}
                </TableCell>
                <TableCell className="text-slate-500 text-sm">{product.sku}</TableCell>
                <TableCell className="text-right text-slate-900">
                  {formatCurrency(product.revenue)}
                </TableCell>
                <TableCell className="text-right text-slate-900">
                  {formatCurrency(product.cost)}
                </TableCell>
                <TableCell
                  className={`text-right font-medium ${
                    product.margin >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {formatCurrency(product.margin)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {/* Progress Bar */}
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden min-w-[60px]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isNegative ? 'bg-red-400' : 'bg-green-400'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span
                      className={`text-sm font-medium w-14 text-right ${
                        isNegative ? 'text-red-600' : 'text-slate-700'
                      }`}
                    >
                      {product.marginRate !== null
                        ? `${product.marginRate.toFixed(1)}%`
                        : 'N/A'}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
