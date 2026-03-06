import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface RecentOrder {
  id: string
  channel: string
  buyerName: string | null
  totalAmount: string | null
  status: string
  orderedAt: Date | null
}

interface RecentOrdersTableProps {
  orders: RecentOrder[]
}

// 상태 배지 색상 매핑
const STATUS_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  pending: {
    label: '미처리',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  ordered: {
    label: '발주완료',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  shipped: {
    label: '배송중',
    className: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  completed: {
    label: '완료',
    className: 'bg-green-100 text-green-800 border-green-200',
  },
  cancelled: {
    label: '취소',
    className: 'bg-red-100 text-red-800 border-red-200',
  },
}

// 기존 상태명 호환 매핑
const LEGACY_STATUS_MAP: Record<string, string> = {
  processing: 'ordered',
}

const CHANNEL_LABELS: Record<string, string> = {
  smartstore: '스마트스토어',
  coupang: '쿠팡',
  gmarket: 'G마켓',
  '11st': '11번가',
  auction: '옥션',
  inthemarket: '인더마켓',
  manual: '직접입력',
}

function formatDate(date: Date | null): string {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatAmount(amount: string | null): string {
  if (!amount) return '-'
  return Number(amount).toLocaleString('ko-KR') + '원'
}

// 최근 주문 목록 테이블 컴포넌트 - shadcn Table + Badge 사용
export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border bg-white">
        <p className="text-sm text-slate-400">최근 주문 내역이 없습니다</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-white shadow-sm">
      <div className="border-b px-6 py-4">
        <h3 className="text-base font-semibold text-slate-900">최근 주문</h3>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs font-medium uppercase tracking-wide text-slate-500">
              주문일
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide text-slate-500">
              채널
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide text-slate-500">
              구매자
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide text-slate-500">
              금액
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide text-slate-500">
              상태
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const normalizedStatus =
              LEGACY_STATUS_MAP[order.status] ?? order.status
            const statusConfig = STATUS_CONFIG[normalizedStatus] ?? {
              label: order.status,
              className: 'bg-slate-100 text-slate-800 border-slate-200',
            }
            return (
              <TableRow key={order.id}>
                <TableCell className="text-sm text-slate-700">
                  {formatDate(order.orderedAt)}
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  {CHANNEL_LABELS[order.channel] ?? order.channel}
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  {order.buyerName ?? '-'}
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  {formatAmount(order.totalAmount)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn('text-xs font-medium', statusConfig.className)}
                  >
                    {statusConfig.label}
                  </Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
