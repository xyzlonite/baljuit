import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orders, orderItems } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import type { ParsedOrder, ImportResult } from '@/lib/parsers'

// POST /api/orders/import/confirm - 파싱된 주문 실제 저장
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
  }

  const userId = session.user.id

  try {
    const body = await request.json() as { orders: ParsedOrder[]; channel: string }
    const { orders: parsedOrders, channel } = body

    if (!parsedOrders || !Array.isArray(parsedOrders)) {
      return NextResponse.json({ error: '주문 데이터가 없습니다' }, { status: 400 })
    }

    if (!channel) {
      return NextResponse.json({ error: '채널을 선택해주세요' }, { status: 400 })
    }

    const result: ImportResult = {
      created: 0,
      skipped: 0,
      failed: [],
    }

    for (let i = 0; i < parsedOrders.length; i++) {
      const parsedOrder = parsedOrders[i]
      try {
        // 중복 주문 확인 (userId + channel + channelOrderId)
        const existing = await db
          .select({ id: orders.id })
          .from(orders)
          .where(
            and(
              eq(orders.userId, userId as unknown as `${string}-${string}-${string}-${string}-${string}`),
              eq(orders.channel, channel),
              eq(orders.channelOrderId, parsedOrder.channelOrderId),
            ),
          )
          .limit(1)

        if (existing.length > 0) {
          result.skipped++
          continue
        }

        // 주문 생성
        const totalAmount = parsedOrder.items.reduce(
          (sum, item) => sum + item.quantity * item.unitPrice,
          0,
        )

        const [newOrder] = await db
          .insert(orders)
          .values({
            userId: userId as unknown as `${string}-${string}-${string}-${string}-${string}`,
            channel,
            channelOrderId: parsedOrder.channelOrderId,
            status: 'pending',
            buyerName: parsedOrder.buyerName,
            buyerPhone: parsedOrder.buyerPhone,
            receiverName: parsedOrder.buyerName,
            receiverAddress: parsedOrder.buyerAddress,
            orderedAt: new Date(parsedOrder.orderedAt),
            totalAmount: String(totalAmount),
            rawData: parsedOrder.raw,
          })
          .returning()

        // 주문 아이템 생성
        if (parsedOrder.items.length > 0) {
          await db.insert(orderItems).values(
            parsedOrder.items.map((item) => ({
              orderId: newOrder.id,
              channelProductId: item.channelProductId ?? null,
              channelProductName: item.productName,
              quantity: item.quantity,
              unitPrice: String(item.unitPrice),
              totalPrice: String(item.quantity * item.unitPrice),
            })),
          )
        }

        result.created++
      } catch (err) {
        result.failed.push({ row: i + 1, error: String(err) })
      }
    }

    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: `임포트 중 오류가 발생했습니다: ${String(err)}` },
      { status: 500 },
    )
  }
}
