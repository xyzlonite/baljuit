import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { CheckCircle, XCircle, AlertCircle, Loader2, RefreshCw } from 'lucide-react'

interface SyncLog {
  id: string
  syncType: string
  status: string
  itemsSynced: number | null
  itemsSkipped: number | null
  errorMessage: string | null
  startedAt: Date
  completedAt: Date | null
}

interface SyncLogTableProps {
  logs: SyncLog[]
}

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'destructive' | 'outline'> = {
  success: 'success',
  partial: 'warning',
  failed: 'destructive',
  running: 'outline',
}

const STATUS_LABELS: Record<string, string> = {
  success: '성공',
  partial: '일부 성공',
  failed: '실패',
  running: '진행 중',
}

const SYNC_TYPE_LABELS: Record<string, string> = {
  orders: '주문',
  products: '상품',
  reviews: '리뷰/문의',
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'success':
      return <CheckCircle className="h-4 w-4 text-green-500" />
    case 'failed':
      return <XCircle className="h-4 w-4 text-red-500" />
    case 'partial':
      return <AlertCircle className="h-4 w-4 text-amber-500" />
    case 'running':
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
    default:
      return <RefreshCw className="h-4 w-4 text-slate-400" />
  }
}

export function SyncLogTable({ logs }: SyncLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center">
        <RefreshCw className="mb-3 h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">동기화 이력이 없습니다</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="w-24">유형</TableHead>
            <TableHead className="w-32">상태</TableHead>
            <TableHead className="w-20 text-right">수집</TableHead>
            <TableHead className="w-20 text-right">스킵</TableHead>
            <TableHead className="w-36">시작 시간</TableHead>
            <TableHead>오류</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-medium">
                {SYNC_TYPE_LABELS[log.syncType] ?? log.syncType}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <StatusIcon status={log.status} />
                  <Badge variant={STATUS_VARIANTS[log.status] ?? 'outline'} className="text-xs">
                    {STATUS_LABELS[log.status] ?? log.status}
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {(log.itemsSynced ?? 0).toLocaleString()}
              </TableCell>
              <TableCell className="text-right tabular-nums text-slate-500">
                {(log.itemsSkipped ?? 0).toLocaleString()}
              </TableCell>
              <TableCell className="text-slate-500">
                {format(log.startedAt, 'MM.dd HH:mm', { locale: ko })}
              </TableCell>
              <TableCell className="max-w-xs">
                {log.errorMessage ? (
                  <span
                    className="block truncate text-xs text-red-500"
                    title={log.errorMessage}
                  >
                    {log.errorMessage}
                  </span>
                ) : (
                  <span className="text-slate-300">-</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
