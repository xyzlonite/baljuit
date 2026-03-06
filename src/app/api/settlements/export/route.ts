import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { SettlementService } from '@/lib/services/settlement.service'

const settlementService = new SettlementService()

// GET /api/settlements/export?year=2024&month=1 - 정산 엑셀 내보내기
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

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0) // 해당 월의 마지막 날

    const buffer = await settlementService.exportToExcel(session.user.id, startDate, endDate)

    const filename = `정산_${year}년_${month}월.xlsx`
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    })
  } catch (error) {
    console.error('정산 엑셀 내보내기 오류:', error)
    return NextResponse.json({ error: '엑셀 내보내기에 실패했습니다' }, { status: 500 })
  }
}
