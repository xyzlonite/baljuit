'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { MoreHorizontal, Trash2, ArrowRight, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { OrderStatusBadge } from './OrderStatusBadge'
import { EmptyState } from '@/components/ui/empty-state'
import type { Order } from '@/lib/db/queries/orders'
import { CHANNEL_OPTIONS, ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

interface OrderTableProps {
  orders: Order[]
  total: number
  page: number
  limit: number
  isFiltered?: boolean
}

const channelLabel = (channel: string) =>
  CHANNEL_OPTIONS.find((c) => c.value === channel)?.label ?? channel

const formatAmount = (amount: string | null) => {
  if (!amount) return '-'
  return Number(amount).toLocaleString('ko-KR') + '원'
}

const formatDate = (date: Date | null) => {
  if (!date) return '-'
  try {
    return format(new Date(date), 'yyyy.MM.dd', { locale: ko })
  } catch {
    return '-'
  }
}

// 각 상태에서 전환 가능한 다음 상태 목록
const NEXT_STATUS_OPTIONS: Record<string, string[]> = {
  pending: ['ordered', 'cancelled'],
  ordered: ['shipped', 'cancelled'],
  shipped: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export function OrderTable({ orders, total, page, limit, isFiltered = false }: OrderTableProps) {
  const router = useRouter()
  const [changingStatus, setChangingStatus] = useState<string | null>(null)

  const totalPages = Math.ceil(total / limit)

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setChangingStatus(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) {
        const data = await res.json()
        alert(data.error ?? '상태 변경에 실패했습니다')
        return
      }
      router.refresh()
    } finally {
      setChangingStatus(null)
    }
  }

  const handleDelete = async (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('주문을 삭제하시겠습니까?')) return
    const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' })
    if (!res.ok) {
      alert('주문 삭제에 실패했습니다')
      return
    }
    router.refresh()
  }

  const handleRowClick = (orderId: string) => {
    router.push(`/orders/${orderId}`)
  }

  if (orders.length === 0) {
    if (isFiltered) {
      return (
        <EmptyState
          icon={ShoppingCart}
          title="검색 결과가 없습니다"
          description="필터 조건을 변경하거나 날짜 범위를 확인해보세요."
        />
      )
    }
    return (
      <EmptyState
        icon={ShoppingCart}
        title="아직 주문이 없습니다"
        description="마켓에서 주문 엑셀을 다운로드하여 임포트하거나, 주문을 직접 등록하세요."
        actionLabel="엑셀 임포트"
        actionHref="/orders/import"
        secondaryLabel="수동 등록"
        secondaryHref="/orders/new"
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead className="font-semibold text-slate-600">주문일</TableHead>
              <TableHead className="font-semibold text-slate-600">채널</TableHead>
              <TableHead className="font-semibold text-slate-600">구매자</TableHead>
              <TableHead className="font-semibold text-slate-600">상품</TableHead>
              <TableHead className="text-right font-semibold text-slate-600">총액</TableHead>
              <TableHead className="text-center font-semibold text-slate-600">상태</TableHead>
              <TableHead className="w-12 font-semibold text-slate-600"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => {
              const nextStatuses = NEXT_STATUS_OPTIONS[order.status] ?? []
              const isChanging = changingStatus === order.id

              return (
                <TableRow
                  key={order.id}
                  className="cursor-pointer hover:bg-slate-50"
                  onClick={() => handleRowClick(order.id)}
                >
                  <TableCell className="text-slate-600">
                    {formatDate(order.orderedAt)}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {channelLabel(order.channel)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-slate-800">{order.buyerName ?? '-'}</div>
                    {order.buyerPhone && (
                      <div className="text-xs text-slate-400">{order.buyerPhone}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">상세 보기</span>
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-800">
                    {formatAmount(order.totalAmount)}
                  </TableCell>
                  <TableCell className="text-center">
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => e.stopPropagation()}
                          disabled={isChanging}
                        >
                          <span className="sr-only">메뉴 열기</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuLabel>액션</DropdownMenuLabel>
                        {nextStatuses.length > 0 && (
                          <>
                            <DropdownMenuSeparator />
                            {nextStatuses.map((s) => (
                              <DropdownMenuItem
                                key={s}
                                onClick={() => handleStatusChange(order.id, s)}
                                className="gap-2"
                              >
                                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                                {ORDER_STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s}
                                으로 변경
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem
                          className="gap-2 text-red-600 focus:text-red-600"
                          onClick={(e) => handleDelete(order.id, e)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          삭제
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            총 {total}건 중 {(page - 1) * limit + 1}–{Math.min(page * limit, total)}건
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => router.push(`?page=${page - 1}`)}
            >
              이전
            </Button>
            <span className="flex items-center px-2 text-sm text-slate-600">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => router.push(`?page=${page + 1}`)}
            >
              다음
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
