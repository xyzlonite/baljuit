import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { supplierInputSchema } from '@/lib/validators/supplier.schema'

// GET /api/suppliers - 공급업체 목록 조회
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const suppliers = await supplierService.list(session.user.id)
    return NextResponse.json(suppliers)
  } catch (error) {
    console.error('공급업체 목록 조회 오류:', error)
    return NextResponse.json({ error: '공급업체 목록 조회에 실패했습니다' }, { status: 500 })
  }
}

// POST /api/suppliers - 공급업체 생성
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = supplierInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력값이 올바르지 않습니다', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    // 사용자 플랜 정보 (session에 포함된 경우 사용, 없으면 'free' 기본값)
    const userPlan = (session.user as { plan?: string }).plan ?? 'free'

    const supplier = await supplierService.create(session.user.id, parsed.data, userPlan)
    return NextResponse.json(supplier, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : '공급업체 생성에 실패했습니다'

    if (message === '플랜 한도를 초과했습니다') {
      return NextResponse.json({ error: message }, { status: 403 })
    }
    if (message === '이미 존재하는 공급업체 이름입니다') {
      return NextResponse.json({ error: message }, { status: 409 })
    }

    console.error('공급업체 생성 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
