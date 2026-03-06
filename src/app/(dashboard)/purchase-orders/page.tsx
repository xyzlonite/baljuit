import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { PurchaseOrderList } from '@/components/purchase-orders/PurchaseOrderList'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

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
        <div>
          <h1 className="text-2xl font-bold text-slate-900">발주서</h1>
          <p className="mt-1 text-sm text-slate-500">
            공급업체별 발주서를 관리하세요.
          </p>
        </div>
        <Button asChild>
          <Link href="/purchase-orders/generate">
            <Plus className="h-4 w-4 mr-2" />
            발주서 생성
          </Link>
        </Button>
      </div>
      <PurchaseOrderList purchaseOrders={purchaseOrders} />
    </div>
  )
}
