import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'

const service = new PurchaseOrderService()

// 발주서 목록 조회
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const purchaseOrders = await service.list(session.user.id)
    return NextResponse.json(purchaseOrders)
  } catch (error) {
    console.error('Failed to fetch purchase orders:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
