import { notFound, redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { db } from '@/lib/db'
import { orderItems } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { CHANNEL_OPTIONS, ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

interface OrderDetailPageProps {
  params: Promise<{ id: string }>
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

const nextStatusOptions: Record<string, string[]> = {
  pending: ['ordered', 'cancelled'],
  ordered: ['shipped', 'cancelled'],
  shipped: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const { id } = await params

  let order
  try {
    order = await orderService.getById(session.user.id, id)
  } catch {
    notFound()
  }

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, id))

  const nextStatuses = nextStatusOptions[order.status] ?? []

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">주문 상세</h1>
          <p className="mt-1 text-xs text-slate-400">{order.id}</p>
        </div>
        <a href="/orders">
          <Button variant="outline" size="sm">
            목록으로
          </Button>
        </a>
      </div>

      {/* 기본 정보 */}
      <Card className="mb-4 p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">기본 정보</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-500">채널</span>
            <p className="font-medium text-slate-800">{channelLabel(order.channel)}</p>
          </div>
          <div>
            <span className="text-slate-500">주문일</span>
            <p className="font-medium text-slate-800">{formatDate(order.orderedAt)}</p>
          </div>
          <div>
            <span className="text-slate-500">상태</span>
            <div className="mt-1">
              <OrderStatusBadge status={order.status} />
            </div>
          </div>
          <div>
            <span className="text-slate-500">총액</span>
            <p className="font-medium text-slate-800">{formatAmount(order.totalAmount)}</p>
          </div>
        </div>

        {/* 상태 변경 */}
        {nextStatuses.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-500">상태 변경:</span>
            <div className="mt-2 flex gap-2">
              {nextStatuses.map((status) => (
                <form key={status} action={`/api/orders/${id}/status`} method="PATCH">
                  <input type="hidden" name="status" value={status} />
                  <a
                    href={`/api/orders/${id}/status`}
                    className="inline-flex h-8 items-center rounded-md border border-slate-200 px-3 text-sm hover:bg-slate-50"
                    onClick={async (e) => {
                      e.preventDefault()
                      const res = await fetch(`/api/orders/${id}/status`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status }),
                      })
                      if (res.ok) window.location.reload()
                    }}
                  >
                    {ORDER_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status}
                  </a>
                </form>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 구매자 정보 */}
      <Card className="mb-4 p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">구매자 정보</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-500">구매자명</span>
            <p className="font-medium text-slate-800">{order.buyerName ?? '-'}</p>
          </div>
          <div>
            <span className="text-slate-500">연락처</span>
            <p className="font-medium text-slate-800">{order.buyerPhone ?? '-'}</p>
          </div>
          <div className="col-span-2">
            <span className="text-slate-500">주소</span>
            <p className="font-medium text-slate-800">{order.receiverAddress ?? '-'}</p>
          </div>
        </div>
      </Card>

      {/* 주문 상품 */}
      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">주문 상품</h2>
        {items.length === 0 ? (
          <p className="text-sm text-slate-400">상품 정보가 없습니다</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-2 text-left font-medium text-slate-500">상품명</th>
                  <th className="pb-2 text-right font-medium text-slate-500">수량</th>
                  <th className="pb-2 text-right font-medium text-slate-500">판매가</th>
                  <th className="pb-2 text-right font-medium text-slate-500">소계</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-50">
                    <td className="py-2 text-slate-800">{item.channelProductName ?? '-'}</td>
                    <td className="py-2 text-right text-slate-600">{item.quantity}</td>
                    <td className="py-2 text-right text-slate-600">
                      {item.unitPrice
                        ? Number(item.unitPrice).toLocaleString('ko-KR') + '원'
                        : '-'}
                    </td>
                    <td className="py-2 text-right font-medium text-slate-800">
                      {item.totalPrice
                        ? Number(item.totalPrice).toLocaleString('ko-KR') + '원'
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
