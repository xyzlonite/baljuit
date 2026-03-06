import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { csMemoService } from '@/lib/services/cs-memo.service'
import { csMemoCreateSchema, csMemoFilterSchema } from '@/lib/validators/cs-memo.schema'

// GET /api/cs-memos - CS 메모 전체 목록 조회 (태그/날짜 필터)
export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const rawFilters = {
      orderId: searchParams.get('orderId') ?? undefined,
      tag: searchParams.get('tag') ?? undefined,
      startDate: searchParams.get('startDate') ?? undefined,
      endDate: searchParams.get('endDate') ?? undefined,
    }

    const parsed = csMemoFilterSchema.safeParse(rawFilters)
    if (!parsed.success) {
      return NextResponse.json(
        { error: '유효하지 않은 필터입니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const filters = {
      orderId: parsed.data.orderId,
      tag: parsed.data.tag,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : undefined,
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : undefined,
    }

    const memos = await csMemoService.list(session.user.id, filters)
    return NextResponse.json(memos)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 조회에 실패했습니다'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// POST /api/cs-memos - 주문 없이 CS 메모 생성
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const body = await request.json()

    const parsed = csMemoCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: '유효하지 않은 입력입니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const memo = await csMemoService.create(session.user.id, parsed.data.orderId ?? null, {
      content: parsed.data.content,
      tags: parsed.data.tags ?? [],
    })
    return NextResponse.json(memo, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 생성에 실패했습니다'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
