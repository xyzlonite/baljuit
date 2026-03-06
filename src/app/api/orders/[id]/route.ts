import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { updateOrderSchema } from '@/lib/validators/order.schema'
import { getOrderById, updateOrder } from '@/lib/db/queries/orders'

// GET /api/orders/[id] - 주문 단건 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const order = await orderService.getById(session.user.id, id)
    return NextResponse.json(order)
  } catch (error) {
    const message = error instanceof Error ? error.message : '주문 조회에 실패했습니다'
    if (message === '주문을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// PUT /api/orders/[id] - 주문 수정
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const parsed = updateOrderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    // 소유권 확인
    const order = await getOrderById(id)
    if (!order || order.userId !== session.user.id) {
      return NextResponse.json({ error: '주문을 찾을 수 없습니다' }, { status: 404 })
    }

    const updated = await updateOrder(id, {
      buyerName: parsed.data.buyerName,
      buyerPhone: parsed.data.buyerPhone,
      buyerAddress: parsed.data.buyerAddress,
    })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('주문 수정 오류:', error)
    return NextResponse.json({ error: '주문 수정에 실패했습니다' }, { status: 500 })
  }
}

// DELETE /api/orders/[id] - 주문 삭제
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    await orderService.delete(session.user.id, id)
    return new NextResponse(null, { status: 204 })
  } catch (error) {
    const message = error instanceof Error ? error.message : '주문 삭제에 실패했습니다'
    if (message === '주문을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
