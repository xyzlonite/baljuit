import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { generatePurchaseOrderSchema } from '@/lib/validators/purchase-order.schema'

const service = new PurchaseOrderService()

// 발주서 자동 생성 (pending 주문 집계)
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = generatePurchaseOrderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const { startDate, endDate, supplierIds } = parsed.data
    const purchaseOrders = await service.generateFromOrders(session.user.id, {
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      supplierIds,
    })

    return NextResponse.json(purchaseOrders, { status: 201 })
  } catch (error) {
    console.error('Failed to generate purchase orders:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
