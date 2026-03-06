import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { db } from '@/lib/db'
import { orderItems } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { OrderStatusActions } from '@/components/orders/OrderStatusActions'
import { CHANNEL_OPTIONS } from '@/lib/validators/order.schema'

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
  try {
    return format(new Date(date), 'yyyy년 M월 d일', { locale: ko })
  } catch {
    return '-'
  }
}

const NEXT_STATUS_OPTIONS: Record<string, string[]> = {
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

  const nextStatuses = NEXT_STATUS_OPTIONS[order.status] ?? []

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">주문 상세</h1>
          <p className="mt-1 font-mono text-xs text-slate-400">{order.id}</p>
        </div>
        <Link href="/orders">
          <Button variant="outline" size="sm">
            목록으로
          </Button>
        </Link>
      </div>

      {/* 기본 정보 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-slate-800">기본 정보</CardTitle>
            <OrderStatusBadge status={order.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">채널</p>
              <p className="mt-0.5 font-medium text-slate-800">{channelLabel(order.channel)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">주문일</p>
              <p className="mt-0.5 font-medium text-slate-800">{formatDate(order.orderedAt)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">채널 주문번호</p>
              <p className="mt-0.5 font-mono text-sm font-medium text-slate-800">
                {order.channelOrderId ?? '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">총액</p>
              <p className="mt-0.5 font-medium text-slate-800">{formatAmount(order.totalAmount)}</p>
            </div>
          </div>

          {/* 상태 변경 버튼 */}
          {nextStatuses.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs text-slate-500">상태 변경</p>
              <OrderStatusActions orderId={id} nextStatuses={nextStatuses} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 구매자 / 배송 정보 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-slate-800">구매자 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">구매자명</p>
              <p className="mt-0.5 font-medium text-slate-800">{order.buyerName ?? '-'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">연락처</p>
              <p className="mt-0.5 font-medium text-slate-800">{order.buyerPhone ?? '-'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-slate-500">배송 주소</p>
              <p className="mt-0.5 font-medium text-slate-800">{order.receiverAddress ?? '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 주문 상품 */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-slate-800">주문 상품</CardTitle>
            <span className="text-sm text-slate-500">{items.length}개 품목</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-slate-400">상품 정보가 없습니다</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="pl-6 font-semibold text-slate-600">상품명</TableHead>
                  <TableHead className="text-right font-semibold text-slate-600">수량</TableHead>
                  <TableHead className="text-right font-semibold text-slate-600">판매가</TableHead>
                  <TableHead className="pr-6 text-right font-semibold text-slate-600">소계</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-6 text-slate-800">
                      {item.channelProductName ?? '-'}
                    </TableCell>
                    <TableCell className="text-right text-slate-600">{item.quantity}</TableCell>
                    <TableCell className="text-right text-slate-600">
                      {item.unitPrice
                        ? Number(item.unitPrice).toLocaleString('ko-KR') + '원'
                        : '-'}
                    </TableCell>
                    <TableCell className="pr-6 text-right font-medium text-slate-800">
                      {item.totalPrice
                        ? Number(item.totalPrice).toLocaleString('ko-KR') + '원'
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
