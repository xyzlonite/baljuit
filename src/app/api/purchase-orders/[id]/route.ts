import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { updatePurchaseOrderSchema } from '@/lib/validators/purchase-order.schema'
import { updatePurchaseOrderItem } from '@/lib/db/queries/purchase-orders'

const service = new PurchaseOrderService()

// 특정 발주서 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  try {
    const purchaseOrder = await service.findById(session.user.id, id)
    if (!purchaseOrder) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json(purchaseOrder)
  } catch (error) {
    console.error('Failed to fetch purchase order:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 발주서 아이템 수정
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = await request.json()
    const parsed = updatePurchaseOrderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    // 아이템들 수정
    for (const item of parsed.data.items) {
      await updatePurchaseOrderItem(item.id, {
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })
    }

    const updatedPo = await service.findById(session.user.id, id)
    return NextResponse.json(updatedPo)
  } catch (error) {
    console.error('Failed to update purchase order:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
