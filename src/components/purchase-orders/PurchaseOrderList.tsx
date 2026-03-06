'use client'

import Link from 'next/link'
import type { PurchaseOrderWithRelations } from '@/lib/db/queries/purchase-orders'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { FileText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PurchaseOrderListProps {
  purchaseOrders: PurchaseOrderWithRelations[]
}

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'success' | 'outline' | 'destructive' | 'warning' }> = {
  draft: { label: '초안', variant: 'outline' },
  sent: { label: '발송 완료', variant: 'default' },
  confirmed: { label: '확인 완료', variant: 'success' },
}

// @MX:NOTE: 발주서 이력 목록 테이블 - shadcn Table + 상태 배지
export function PurchaseOrderList({ purchaseOrders }: PurchaseOrderListProps) {
  if (purchaseOrders.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
        <FileText className="mx-auto h-10 w-10 text-slate-300 mb-3" />
        <p className="text-slate-500 mb-4">아직 생성된 발주서가 없습니다.</p>
        <Button asChild>
          <Link href="/purchase-orders/generate">
            <Plus className="h-4 w-4 mr-2" />
            발주서 생성
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>생성일</TableHead>
            <TableHead>공급업체</TableHead>
            <TableHead className="text-right">금액</TableHead>
            <TableHead>상태</TableHead>
            <TableHead>발송일</TableHead>
            <TableHead className="w-16"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchaseOrders.map((po) => {
            const statusInfo = STATUS_MAP[po.status] ?? { label: po.status, variant: 'outline' as const }
            return (
              <TableRow key={po.id}>
                <TableCell className="text-slate-700">
                  {po.createdAt.toLocaleDateString('ko-KR')}
                </TableCell>
                <TableCell className="font-medium text-slate-900">
                  {po.supplier?.name ?? '공급업체 미지정'}
                </TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {po.totalAmount
                    ? `${parseInt(po.totalAmount).toLocaleString()}원`
                    : '-'}
                </TableCell>
                <TableCell>
                  <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                </TableCell>
                <TableCell className="text-slate-500 text-sm">
                  {po.sentAt
                    ? po.sentAt.toLocaleDateString('ko-KR')
                    : '-'}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/purchase-orders/${po.id}`}
                    className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    상세
                  </Link>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
