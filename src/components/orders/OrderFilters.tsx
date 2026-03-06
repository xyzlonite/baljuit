'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CHANNEL_OPTIONS, ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

export function OrderFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== 'all') {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      params.set('page', '1')
      router.push(`/orders?${params.toString()}`)
    },
    [router, searchParams],
  )

  const resetFilters = () => {
    router.push('/orders')
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
      {/* 채널 필터 */}
      <div className="space-y-1.5">
        <Label htmlFor="channel-filter" className="text-xs font-medium text-slate-500">
          채널
        </Label>
        <Select
          value={searchParams.get('channel') ?? 'all'}
          onValueChange={(value) => updateFilter('channel', value)}
        >
          <SelectTrigger id="channel-filter" className="h-8 w-36 text-sm">
            <SelectValue placeholder="전체 채널" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 채널</SelectItem>
            {CHANNEL_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 상태 필터 */}
      <div className="space-y-1.5">
        <Label htmlFor="status-filter" className="text-xs font-medium text-slate-500">
          상태
        </Label>
        <Select
          value={searchParams.get('status') ?? 'all'}
          onValueChange={(value) => updateFilter('status', value)}
        >
          <SelectTrigger id="status-filter" className="h-8 w-32 text-sm">
            <SelectValue placeholder="전체 상태" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 상태</SelectItem>
            {ORDER_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 날짜 범위 */}
      <div className="flex items-end gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="startDate" className="text-xs font-medium text-slate-500">
            시작일
          </Label>
          <Input
            id="startDate"
            type="date"
            className="h-8 w-36 text-sm"
            defaultValue={searchParams.get('startDate') ?? ''}
            onChange={(e) => updateFilter('startDate', e.target.value)}
          />
        </div>
        <span className="mb-1.5 text-slate-400">~</span>
        <div className="space-y-1.5">
          <Label htmlFor="endDate" className="text-xs font-medium text-slate-500">
            종료일
          </Label>
          <Input
            id="endDate"
            type="date"
            className="h-8 w-36 text-sm"
            defaultValue={searchParams.get('endDate') ?? ''}
            onChange={(e) => updateFilter('endDate', e.target.value)}
          />
        </div>
      </div>

      {/* 초기화 버튼 */}
      <Button variant="outline" size="sm" className="h-8" onClick={resetFilters}>
        초기화
      </Button>
    </div>
  )
}
