'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, FileText, Loader2 } from 'lucide-react'

interface GenerateFormProps {
  onGenerated?: (orderId: string) => void
}

// @MX:NOTE: 발주서 생성 폼 - 날짜 범위 선택 후 API 호출로 발주서 생성
export function GenerateForm({ onGenerated }: GenerateFormProps) {
  const router = useRouter()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 오늘 날짜를 기본값으로 설정하기 위한 헬퍼
  const today = new Date().toISOString().split('T')[0]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!startDate || !endDate) {
      setError('시작일과 종료일을 모두 입력해주세요.')
      return
    }

    if (startDate > endDate) {
      setError('시작일이 종료일보다 늦을 수 없습니다.')
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch('/api/purchase-orders/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate + 'T23:59:59').toISOString(),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? '발주서 생성에 실패했습니다.')
      }

      const data = await res.json()
      if (data.length === 0) {
        setError('선택한 기간에 대기 중인 주문이 없습니다.')
        return
      }

      // 생성된 첫 번째 발주서 ID로 콜백 or 리다이렉트
      if (onGenerated && data[0]?.id) {
        onGenerated(data[0].id)
      } else {
        router.push('/purchase-orders')
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 날짜 범위 선택 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">시작일</Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            max={today}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">종료일</Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            max={today}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
      </div>

      <p className="text-xs text-slate-500">
        선택한 기간의 대기 중인 주문을 공급업체별로 집계하여 발주서를 자동 생성합니다.
      </p>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              생성 중...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4" />
              발주서 생성
            </>
          )}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href="/purchase-orders">취소</Link>
        </Button>
      </div>
    </form>
  )
}
