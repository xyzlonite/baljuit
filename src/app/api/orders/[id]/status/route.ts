import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { updateStatusSchema } from '@/lib/validators/order.schema'

// PATCH /api/orders/[id]/status - 주문 상태 변경
export async function PATCH(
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
    const parsed = updateStatusSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '올바르지 않은 상태값입니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const updated = await orderService.updateStatus(session.user.id, id, parsed.data.status)
    return NextResponse.json(updated)
  } catch (error) {
    const message = error instanceof Error ? error.message : '상태 변경에 실패했습니다'

    if (message === '주문을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    if (message === 'Invalid status transition') {
      return NextResponse.json({ error: '유효하지 않은 상태 전이입니다' }, { status: 422 })
    }

    console.error('주문 상태 변경 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
