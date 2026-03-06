import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { channelMappingInputSchema } from '@/lib/validators/product.schema'

type Params = { params: Promise<{ id: string }> }

// GET /api/products/[id]/mappings - 채널 매핑 목록 조회
export async function GET(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const mappings = await productService.getMappings(session.user.id, id)
    return NextResponse.json(mappings)
  } catch (error) {
    const message = error instanceof Error ? error.message : '매핑 목록 조회에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('매핑 목록 조회 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// POST /api/products/[id]/mappings - 채널 매핑 추가
export async function POST(request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const parsed = channelMappingInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const mapping = await productService.addMapping(session.user.id, id, parsed.data)
    return NextResponse.json(mapping, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : '채널 매핑 추가에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('채널 매핑 추가 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
