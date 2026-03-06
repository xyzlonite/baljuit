import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { PurchaseOrderPreview } from '@/components/purchase-orders/PurchaseOrderPreview'

const service = new PurchaseOrderService()

export default async function PurchaseOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const { id } = await params
  const purchaseOrder = await service.findById(session.user.id, id)

  if (!purchaseOrder) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/purchase-orders" className="text-sm text-slate-600 hover:text-slate-900">
          ← 목록으로
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">발주서 상세</h1>
        <span className="text-sm text-slate-500">
          {purchaseOrder.createdAt.toLocaleDateString('ko-KR')}
        </span>
      </div>
      <PurchaseOrderPreview purchaseOrder={purchaseOrder} />
    </div>
  )
}
