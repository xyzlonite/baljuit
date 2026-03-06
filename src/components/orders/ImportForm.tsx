'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { ParseResult } from '@/lib/parsers'

// 지원 채널 목록
const CHANNELS = [
  { value: 'smartstore', label: '스마트스토어' },
  { value: 'coupang', label: '쿠팡' },
  { value: '11st', label: '11번가' },
  { value: 'gmarket', label: '지마켓' },
  { value: 'auction', label: '옥션' },
]

interface ImportFormProps {
  onParseResult: (result: ParseResult, channel: string) => void
  isLoading?: boolean
}

export function ImportForm({ onParseResult, isLoading }: ImportFormProps) {
  const [channel, setChannel] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    const name = file.name.toLowerCase()
    if (!name.endsWith('.xlsx') && !name.endsWith('.csv') && !name.endsWith('.xls')) {
      setError('xlsx, xls, csv 파일만 지원합니다')
      return
    }
    setSelectedFile(file)
    setError(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handlePreview = async () => {
    if (!channel) {
      setError('채널을 선택해주세요')
      return
    }
    if (!selectedFile) {
      setError('파일을 선택해주세요')
      return
    }

    setError(null)

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('channel', channel)

    try {
      const res = await fetch('/api/orders/import', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '파싱 중 오류가 발생했습니다')
        return
      }

      onParseResult(data, channel)
    } catch {
      setError('파일 업로드 중 오류가 발생했습니다')
    }
  }

  return (
    <div className="space-y-4">
      {/* 채널 선택 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          채널 선택
        </label>
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">채널을 선택하세요</option>
          {CHANNELS.map((ch) => (
            <option key={ch.value} value={ch.value}>
              {ch.label}
            </option>
          ))}
        </select>
      </div>

      {/* 파일 업로드 영역 */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-blue-400 bg-blue-50'
            : selectedFile
              ? 'border-green-400 bg-green-50'
              : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
        />
        {selectedFile ? (
          <div>
            <p className="text-green-700 font-medium">{selectedFile.name}</p>
            <p className="text-sm text-gray-500 mt-1">클릭하여 다른 파일 선택</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-600">파일을 여기에 드래그하거나 클릭하여 선택</p>
            <p className="text-sm text-gray-400 mt-1">지원 형식: xlsx, xls, csv</p>
          </div>
        )}
      </div>

      {/* 오류 메시지 */}
      {error && (
        <p className="text-red-600 text-sm">{error}</p>
      )}

      {/* 미리보기 버튼 */}
      <Button
        onClick={handlePreview}
        disabled={isLoading || !channel || !selectedFile}
        className="w-full"
      >
        {isLoading ? '파싱 중...' : '미리보기'}
      </Button>
    </div>
  )
}
