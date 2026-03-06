import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'

type Params = { params: Promise<{ id: string; mappingId: string }> }

// DELETE /api/products/[id]/mappings/[mappingId] - 채널 매핑 삭제
export async function DELETE(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { id, mappingId } = await params
    await productService.deleteMapping(session.user.id, id, mappingId)
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : '매핑 삭제에 실패했습니다'
    if (message === '상품을 찾을 수 없습니다' || message === '매핑을 찾을 수 없습니다') {
      return NextResponse.json({ error: message }, { status: 404 })
    }
    console.error('매핑 삭제 오류:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
