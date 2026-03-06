import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { supplierUpdateSchema } from '@/lib/validators/supplier.schema'

type RouteParams = { params: Promise<{ id: string }> }

// GET /api/suppliers/[id] - 공급업체 단건 조회
export async function GET(_request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const supplier = await supplierService.getById(session.user.id, id)
    return NextResponse.json(supplier)
  } catch (error) {
    const message = error instanceof Error ? error.message : '공급업체 조회에 실패했습니다'
    if (message === '공급업체를 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// PUT /api/suppliers/[id] - 공급업체 수정
export async function PUT(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const parsed = supplierUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const supplier = await supplierService.update(session.user.id, id, parsed.data)
    return NextResponse.json(supplier)
  } catch (error) {
    const message = error instanceof Error ? error.message : '공급업체 수정에 실패했습니다'
    if (message === '공급업체를 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE /api/suppliers/[id] - 공급업체 삭제
export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    await supplierService.delete(session.user.id, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : '공급업체 삭제에 실패했습니다'
    if (message === '공급업체를 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    if (message === '연결된 상품이 있어 공급업체를 삭제할 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 409 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
