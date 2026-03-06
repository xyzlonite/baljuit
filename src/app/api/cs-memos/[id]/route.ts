import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { csMemoService } from '@/lib/services/cs-memo.service'
import { csMemoUpdateSchema } from '@/lib/validators/cs-memo.schema'

// PUT /api/cs-memos/[id] - CS 메모 수정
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

    const parsed = csMemoUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: '유효하지 않은 입력입니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const memo = await csMemoService.update(session.user.id, id, parsed.data)
    return NextResponse.json(memo)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 수정에 실패했습니다'
    if (message === '메모를 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE /api/cs-memos/[id] - CS 메모 삭제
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
    await csMemoService.delete(session.user.id, id)
    return new NextResponse(null, { status: 204 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CS 메모 삭제에 실패했습니다'
    if (message === '메모를 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
