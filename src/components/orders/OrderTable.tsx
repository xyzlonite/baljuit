'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { OrderStatusBadge } from './OrderStatusBadge'
import type { Order } from '@/lib/db/queries/orders'
import { CHANNEL_OPTIONS, ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

interface OrderTableProps {
  orders: Order[]
  total: number
  page: number
  limit: number
}

const channelLabel = (channel: string) =>
  CHANNEL_OPTIONS.find((c) => c.value === channel)?.label ?? channel

const formatAmount = (amount: string | null) => {
  if (!amount) return '-'
  return Number(amount).toLocaleString('ko-KR') + '원'
}

const formatDate = (date: Date | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('ko-KR')
}

export function OrderTable({ orders, total, page, limit }: OrderTableProps) {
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

  const handleDelete = async (orderId: string) => {
    if (!confirm('주문을 삭제하시겠습니까?')) return
    const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' })
    if (!res.ok) {
      alert('주문 삭제에 실패했습니다')
      return
    }
    router.refresh()
  }

  const nextStatusOptions: Record<string, string[]> = {
    pending: ['ordered', 'cancelled'],
    ordered: ['shipped', 'cancelled'],
    shipped: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  }

  if (orders.length === 0) {
    return (
      <Card className="flex h-40 items-center justify-center text-slate-400">
        주문 내역이 없습니다
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="p-3 text-left font-medium text-slate-600">주문일</th>
              <th className="p-3 text-left font-medium text-slate-600">채널</th>
              <th className="p-3 text-left font-medium text-slate-600">구매자</th>
              <th className="p-3 text-left font-medium text-slate-600">상품</th>
              <th className="p-3 text-right font-medium text-slate-600">총액</th>
              <th className="p-3 text-center font-medium text-slate-600">상태</th>
              <th className="p-3 text-center font-medium text-slate-600">액션</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const nextStatuses = nextStatusOptions[order.status] ?? []
              return (
                <tr
                  key={order.id}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="p-3 text-slate-600">{formatDate(order.orderedAt)}</td>
                  <td className="p-3 text-slate-600">{channelLabel(order.channel)}</td>
                  <td className="p-3">
                    <div className="font-medium text-slate-800">{order.buyerName ?? '-'}</div>
                    <div className="text-xs text-slate-400">{order.buyerPhone ?? ''}</div>
                  </td>
                  <td className="p-3">
                    <a
                      href={`/orders/${order.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      상세 보기
                    </a>
                  </td>
                  <td className="p-3 text-right font-medium text-slate-800">
                    {formatAmount(order.totalAmount)}
                  </td>
                  <td className="p-3 text-center">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-2">
                      {nextStatuses.length > 0 && (
                        <select
                          className="h-7 rounded border border-slate-200 px-1 text-xs"
                          value=""
                          disabled={changingStatus === order.id}
                          onChange={(e) => {
                            if (e.target.value) {
                              handleStatusChange(order.id, e.target.value)
                              e.target.value = ''
                            }
                          }}
                        >
                          <option value="">상태변경</option>
                          {nextStatuses.map((s) => (
                            <option key={s} value={s}>
                              {ORDER_STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s}
                            </option>
                          ))}
                        </select>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-red-500 hover:text-red-700"
                        onClick={() => handleDelete(order.id)}
                      >
                        삭제
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            총 {total}건 중 {(page - 1) * limit + 1}-{Math.min(page * limit, total)}건
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() =>
                router.push(`?page=${page - 1}`)
              }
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
              onClick={() =>
                router.push(`?page=${page + 1}`)
              }
            >
              다음
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
