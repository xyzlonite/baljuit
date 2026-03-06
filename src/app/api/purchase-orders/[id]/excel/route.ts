import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PurchaseOrderService } from '@/lib/services/purchase-order.service'
import { generatePurchaseOrderExcel } from '@/lib/excel/purchase-order.excel'

const service = new PurchaseOrderService()

// 발주서 Excel 다운로드
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const po = await service.findById(session.user.id, id)
    if (!po) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const buffer = generatePurchaseOrderExcel({
      supplierName: po.supplier?.name ?? '공급업체 미지정',
      createdAt: po.createdAt,
      items: po.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice ? parseFloat(item.unitPrice) : 0,
        subtotal: item.subtotal ? parseFloat(item.subtotal) : 0,
      })),
      totalAmount: po.totalAmount ? parseFloat(po.totalAmount) : 0,
    })

    const dateStr = po.createdAt.toLocaleDateString('ko-KR').replace(/\./g, '-').trim()
    const filename = `purchase-order-${dateStr}.xlsx`

    return new NextResponse(buffer as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('Failed to generate Excel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
