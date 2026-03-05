import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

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

export function SyncLogTable({ logs }: SyncLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-md border border-slate-200 p-8 text-center text-sm text-slate-500">
        동기화 이력이 없습니다
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-md border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-4 py-3 text-left font-medium text-slate-600">유형</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">상태</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">수집</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">스킵</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">시작 시간</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">오류</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b border-slate-100 last:border-0">
              <td className="px-4 py-3">
                {SYNC_TYPE_LABELS[log.syncType] ?? log.syncType}
              </td>
              <td className="px-4 py-3">
                <Badge variant={STATUS_VARIANTS[log.status] ?? 'outline'}>
                  {STATUS_LABELS[log.status] ?? log.status}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">{log.itemsSynced ?? 0}</td>
              <td className="px-4 py-3 text-right">{log.itemsSkipped ?? 0}</td>
              <td className="px-4 py-3 text-slate-500">
                {format(log.startedAt, 'MM.dd HH:mm', { locale: ko })}
              </td>
              <td className="px-4 py-3 max-w-xs truncate text-red-500">
                {log.errorMessage ?? '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
