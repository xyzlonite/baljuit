import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { orderService } from '@/lib/services/order.service'
import { createOrderSchema, orderFiltersSchema } from '@/lib/validators/order.schema'

// GET /api/orders - 주문 목록 조회
export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const rawFilters = {
      page: searchParams.get('page') ?? '1',
      limit: searchParams.get('limit') ?? '20',
      channel: searchParams.get('channel') ?? undefined,
      status: searchParams.get('status') ?? undefined,
      startDate: searchParams.get('startDate') ?? undefined,
      endDate: searchParams.get('endDate') ?? undefined,
    }

    const parsed = orderFiltersSchema.safeParse(rawFilters)
    if (!parsed.success) {
      return NextResponse.json(
        { error: '필터 값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const result = await orderService.list(session.user.id, parsed.data)
    return NextResponse.json(result)
  } catch (error) {
    console.error('주문 목록 조회 오류:', error)
    return NextResponse.json({ error: '주문 목록 조회에 실패했습니다' }, { status: 500 })
  }
}

// POST /api/orders - 주문 생성
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = createOrderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const userPlan = (session.user as { plan?: string }).plan ?? 'free'
    const order = await orderService.create(session.user.id, parsed.data, userPlan)
    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : '주문 생성에 실패했습니다'

    if (message === 'Monthly order limit exceeded') {
      return NextResponse.json({ error: '월별 주문 한도를 초과했습니다' }, { status: 403 })
    }

    console.error('주문 생성 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
