import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { Button } from '@/components/ui/button'
import { OrderTable } from '@/components/orders/OrderTable'
import { OrderFilters } from '@/components/orders/OrderFilters'

interface OrdersPageProps {
  searchParams: Promise<{
    page?: string
    limit?: string
    channel?: string
    status?: string
    startDate?: string
    endDate?: string
  }>
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const params = await searchParams
  const page = Math.max(1, Number(params.page ?? '1'))
  const limit = Math.min(100, Math.max(1, Number(params.limit ?? '20')))

  const isFiltered = !!(params.channel || params.status || params.startDate || params.endDate)
  const filters = {
    page,
    limit,
    channel: params.channel,
    status: params.status,
    startDate: params.startDate ? new Date(params.startDate) : undefined,
    endDate: params.endDate ? new Date(params.endDate) : undefined,
  }

  const { items: orders, total } = await orderService.list(session.user.id, filters)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">주문 관리</h1>
          <p className="mt-1 text-sm text-slate-500">총 {total}건의 주문</p>
        </div>
        <div className="flex gap-2">
          <Link href="/orders/import">
            <Button variant="outline">엑셀 임포트</Button>
          </Link>
          <Link href="/orders/new">
            <Button>+ 주문 등록</Button>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <Suspense fallback={<div className="h-16 animate-pulse rounded-lg bg-slate-100" />}>
          <OrderFilters />
        </Suspense>

        <OrderTable orders={orders} total={total} page={page} limit={limit} isFiltered={isFiltered} />
      </div>
    </div>
  )
}
