import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { parsers } from '@/lib/parsers'

// POST /api/orders/import - 엑셀/CSV 파일 파싱 (미리보기용)
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const channel = formData.get('channel') as string | null

    if (!file) {
      return NextResponse.json({ error: '파일이 없습니다' }, { status: 400 })
    }

    if (!channel) {
      return NextResponse.json({ error: '채널을 선택해주세요' }, { status: 400 })
    }

    const parser = parsers[channel]
    if (!parser) {
      return NextResponse.json(
        { error: `지원하지 않는 채널입니다: ${channel}` },
        { status: 400 },
      )
    }

    const fileName = file.name.toLowerCase()
    const fileType = fileName.endsWith('.csv') ? 'csv' : 'xlsx'

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const result = parser.parse(buffer, fileType)

    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: `파일 파싱 중 오류가 발생했습니다: ${String(err)}` },
      { status: 500 },
    )
  }
}
