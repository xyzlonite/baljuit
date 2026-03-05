import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/integrations/inthemarket/session'
import { z } from 'zod'

const testSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id') ?? ''
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = testSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  try {
    await getSession(parsed.data)
    return NextResponse.json({ success: true, message: '연결 성공' })
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : '연결 실패',
      },
      { status: 400 },
    )
  }
}
