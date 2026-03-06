'use client'

import type { PurchaseOrderWithRelations } from '@/lib/db/queries/purchase-orders'

interface PurchaseOrderListProps {
  purchaseOrders: PurchaseOrderWithRelations[]
}

const STATUS_LABELS: Record<string, string> = {
  draft: '초안',
  sent: '발송 완료',
}

// 상태 배지 색상
function getStatusColor(status: string): string {
  switch (status) {
    case 'sent':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-yellow-100 text-yellow-800'
  }
}

export function PurchaseOrderList({ purchaseOrders }: PurchaseOrderListProps) {
  if (purchaseOrders.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-500">발주서가 없습니다.</p>
        <a
          href="/purchase-orders/generate"
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          발주서 생성
        </a>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left">
          <tr>
            <th className="px-4 py-3 font-medium text-slate-600">날짜</th>
            <th className="px-4 py-3 font-medium text-slate-600">공급업체</th>
            <th className="px-4 py-3 font-medium text-slate-600 text-right">금액</th>
            <th className="px-4 py-3 font-medium text-slate-600">상태</th>
            <th className="px-4 py-3 font-medium text-slate-600">발송</th>
            <th className="px-4 py-3 font-medium text-slate-600"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {purchaseOrders.map((po) => (
            <tr key={po.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-slate-700">
                {po.createdAt.toLocaleDateString('ko-KR')}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {po.supplier?.name ?? '공급업체 미지정'}
              </td>
              <td className="px-4 py-3 text-right text-slate-700">
                {po.totalAmount
                  ? `${parseInt(po.totalAmount).toLocaleString()}원`
                  : '-'}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(po.status)}`}
                >
                  {STATUS_LABELS[po.status] ?? po.status}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-500 text-xs">
                {po.sentAt
                  ? po.sentAt.toLocaleDateString('ko-KR')
                  : '-'}
              </td>
              <td className="px-4 py-3">
                <a
                  href={`/purchase-orders/${po.id}`}
                  className="text-slate-600 underline hover:text-slate-900 text-xs"
                >
                  상세
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
