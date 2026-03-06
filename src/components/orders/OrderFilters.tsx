'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { CHANNEL_OPTIONS, ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

export function OrderFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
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
    <div className="flex flex-wrap gap-4 rounded-lg border border-slate-200 bg-white p-4">
      {/* 날짜 범위 */}
      <div className="flex items-end gap-2">
        <div className="space-y-1">
          <Label htmlFor="startDate" className="text-xs text-slate-500">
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
        <span className="pb-1 text-slate-400">~</span>
        <div className="space-y-1">
          <Label htmlFor="endDate" className="text-xs text-slate-500">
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

      {/* 채널 필터 */}
      <div className="space-y-1">
        <Label htmlFor="channel" className="text-xs text-slate-500">
          채널
        </Label>
        <select
          id="channel"
          className="h-8 rounded-md border border-slate-200 px-2 text-sm"
          value={searchParams.get('channel') ?? ''}
          onChange={(e) => updateFilter('channel', e.target.value)}
        >
          <option value="">전체 채널</option>
          {CHANNEL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* 상태 필터 */}
      <div className="space-y-1">
        <Label htmlFor="status" className="text-xs text-slate-500">
          상태
        </Label>
        <select
          id="status"
          className="h-8 rounded-md border border-slate-200 px-2 text-sm"
          value={searchParams.get('status') ?? ''}
          onChange={(e) => updateFilter('status', e.target.value)}
        >
          <option value="">전체 상태</option>
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* 초기화 버튼 */}
      <div className="flex items-end">
        <Button variant="outline" size="sm" onClick={resetFilters}>
          초기화
        </Button>
      </div>
    </div>
  )
}
