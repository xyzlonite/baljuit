import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { productUpdateSchema } from '@/lib/validators/product.schema'

type Params = { params: Promise<{ id: string }> }

// GET /api/products/[id] - 상품 단건 조회
export async function GET(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const product = await productService.getById(session.user.id, id)
    return NextResponse.json(product)
  } catch (error) {
    const message = error instanceof Error ? error.message : '상품 조회에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('상품 조회 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// PUT /api/products/[id] - 상품 업데이트
export async function PUT(request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const parsed = productUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const product = await productService.update(session.user.id, id, parsed.data)
    return NextResponse.json(product)
  } catch (error) {
    const message = error instanceof Error ? error.message : '상품 업데이트에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('상품 업데이트 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE /api/products/[id] - 상품 삭제
export async function DELETE(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    await productService.delete(session.user.id, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : '상품 삭제에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('상품 삭제 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
