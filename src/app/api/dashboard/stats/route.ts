import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getDashboardStats } from '@/lib/db/queries/dashboard'

// @MX:ANCHOR: 대시보드 통계 API 엔드포인트 - 대시보드 페이지에서 사용
// @MX:REASON: 인증된 사용자의 통계 데이터를 제공하는 핵심 API

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const stats = await getDashboardStats(session.user.id)
    return NextResponse.json(stats)
  } catch (error) {
    console.error('대시보드 통계 조회 오류:', error)
    return NextResponse.json(
      { error: '통계 데이터를 불러오는 중 오류가 발생했습니다' },
      { status: 500 },
    )
  }
}
