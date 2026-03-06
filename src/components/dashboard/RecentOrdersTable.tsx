interface RecentOrder {
  id: string
  channel: string
  buyerName: string | null
  totalAmount: string | null
  status: string
  orderedAt: Date | null
}

interface RecentOrdersTableProps {
  orders: RecentOrder[]
}

// 상태 표시 뱃지 색상 매핑
const statusLabels: Record<string, { label: string; className: string }> = {
  pending: { label: '대기', className: 'bg-yellow-100 text-yellow-800' },
  processing: { label: '처리중', className: 'bg-blue-100 text-blue-800' },
  completed: { label: '완료', className: 'bg-green-100 text-green-800' },
  cancelled: { label: '취소', className: 'bg-red-100 text-red-800' },
}

function formatDate(date: Date | null): string {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatAmount(amount: string | null): string {
  if (!amount) return '-'
  return Number(amount).toLocaleString('ko-KR') + '원'
}

// 최근 주문 목록 테이블 컴포넌트
export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900">최근 주문</h3>
        <p className="mt-4 text-sm text-gray-400">주문 내역이 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="px-6 py-4">
        <h3 className="text-base font-semibold text-gray-900">최근 주문</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-t border-gray-200 bg-gray-50 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
              <th className="px-6 py-3">주문일</th>
              <th className="px-6 py-3">채널</th>
              <th className="px-6 py-3">구매자</th>
              <th className="px-6 py-3">금액</th>
              <th className="px-6 py-3">상태</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => {
              const statusInfo = statusLabels[order.status] ?? {
                label: order.status,
                className: 'bg-gray-100 text-gray-800',
              }
              return (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatDate(order.orderedAt)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {order.channel}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {order.buyerName ?? '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatAmount(order.totalAmount)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
