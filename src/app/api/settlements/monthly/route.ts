import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { SettlementService } from '@/lib/services/settlement.service'

const settlementService = new SettlementService()

// GET /api/settlements/monthly?year=2024&month=1 - 월별 정산 조회
export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const yearStr = searchParams.get('year')
    const monthStr = searchParams.get('month')

    const now = new Date()
    const year = yearStr ? parseInt(yearStr, 10) : now.getFullYear()
    const month = monthStr ? parseInt(monthStr, 10) : now.getMonth() + 1

    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json({ error: '유효하지 않은 날짜입니다' }, { status: 400 })
    }

    const data = await settlementService.getMonthly(session.user.id, year, month)
    return NextResponse.json(data)
  } catch (error) {
    console.error('월별 정산 조회 오류:', error)
    return NextResponse.json({ error: '정산 데이터 조회에 실패했습니다' }, { status: 500 })
  }
}
