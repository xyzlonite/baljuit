import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'

const service = new PurchaseOrderService()

// 발주서 이메일 발송
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    await service.sendEmail(session.user.id, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'

    if (message === 'Supplier email not configured') {
      return NextResponse.json({ error: message }, { status: 400 })
    }
    if (message === 'Email send limit exceeded') {
      return NextResponse.json({ error: message }, { status: 429 })
    }
    if (message === 'Purchase order not found') {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    console.error('Failed to send purchase order email:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
