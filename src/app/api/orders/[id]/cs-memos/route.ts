import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { csMemoService } from '@/lib/services/cs-memo.service'
import { csMemoCreateSchema } from '@/lib/validators/cs-memo.schema'

// GET /api/orders/[id]/cs-memos - 주문별 CS 메모 목록 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id: orderId } = await params
    const memos = await csMemoService.list(session.user.id, { orderId })
    return NextResponse.json(memos)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 조회에 실패했습니다'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// POST /api/orders/[id]/cs-memos - 주문에 CS 메모 생성
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id: orderId } = await params
    const body = await request.json()

    const parsed = csMemoCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: '유효하지 않은 입력입니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const memo = await csMemoService.create(session.user.id, orderId, {
      content: parsed.data.content,
      tags: parsed.data.tags ?? [],
    })
    return NextResponse.json(memo, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 생성에 실패했습니다'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
