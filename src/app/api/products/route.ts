import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { productInputSchema } from '@/lib/validators/product.schema'

// GET /api/products - 상품 목록 조회 (페이지네이션 + 검색)
export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') ?? '1', 10)
    const limit = parseInt(searchParams.get('limit') ?? '20', 10)
    const search = searchParams.get('search') ?? undefined

    const result = await productService.list(session.user.id, { page, limit, search })
    return NextResponse.json(result)
  } catch (error) {
    console.error('상품 목록 조회 오류:', error)
    return NextResponse.json({ error: '상품 목록 조회에 실패했습니다' }, { status: 500 })
  }
}

// POST /api/products - 상품 생성
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = productInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const userPlan = (session.user as { plan?: string }).plan ?? 'free'
    const product = await productService.create(session.user.id, parsed.data, userPlan)
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : '상품 생성에 실패했습니다'

    if (message === '플랜 한도를 초과했습니다') {
      return NextResponse.json({ error: message }, { status: 403 })
    }
    if (message === '이미 존재하는 SKU입니다') {
      return NextResponse.json({ error: message }, { status: 409 })
    }

    console.error('상품 생성 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
