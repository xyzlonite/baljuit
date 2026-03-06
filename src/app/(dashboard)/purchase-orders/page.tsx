import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { PurchaseOrderList } from '@/components/purchase-orders/PurchaseOrderList'

const service = new PurchaseOrderService()

export default async function PurchaseOrdersPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const purchaseOrders = await service.list(session.user.id)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">발주서</h1>
        <a
          href="/purchase-orders/generate"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          발주서 생성
        </a>
      </div>
      <PurchaseOrderList purchaseOrders={purchaseOrders} />
    </div>
  )
}
