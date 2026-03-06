'use client'

import { useState } from 'react'
import { ImportForm } from '@/components/orders/ImportForm'
import { ImportPreview } from '@/components/orders/ImportPreview'
import type { ParseResult, ParsedOrder, ImportResult } from '@/lib/parsers'

export default function OrderImportPage() {
  const [parseResult, setParseResult] = useState<ParseResult | null>(null)
  const [channel, setChannel] = useState('')
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [isParseLoading, setIsParseLoading] = useState(false)
  const [isImportLoading, setIsImportLoading] = useState(false)

  const handleParseResult = (result: ParseResult, selectedChannel: string) => {
    setParseResult(result)
    setChannel(selectedChannel)
    setImportResult(null)
  }

  const handleConfirm = async () => {
    if (!parseResult || !channel) return

    setIsImportLoading(true)
    try {
      const res = await fetch('/api/orders/import/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orders: parseResult.orders as ParsedOrder[],
          channel,
        }),
      })
      const data = await res.json()
      setImportResult(data)
    } catch {
      alert('임포트 중 오류가 발생했습니다')
    } finally {
      setIsImportLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">주문 임포트</h1>
        <p className="text-gray-500 mt-1">엑셀 또는 CSV 파일에서 주문을 가져옵니다</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <ImportForm
          onParseResult={(result, ch) => {
            setIsParseLoading(false)
            handleParseResult(result, ch)
          }}
          isLoading={isParseLoading}
        />
      </div>

      {parseResult && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <ImportPreview
            result={parseResult}
            channel={channel}
            onConfirm={handleConfirm}
            importResult={importResult}
            isLoading={isImportLoading}
          />
        </div>
      )}
    </div>
  )
}
