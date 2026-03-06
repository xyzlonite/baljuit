'use client'

import { useState, useRef } from 'react'
import { Upload, FileSpreadsheet, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ParseResult } from '@/lib/parsers'

// 지원 채널 목록
const CHANNELS = [
  { value: 'smartstore', label: '스마트스토어' },
  { value: 'coupang', label: '쿠팡' },
  { value: '11st', label: '11번가' },
  { value: 'gmarket', label: '지마켓' },
  { value: 'auction', label: '옥션' },
  { value: 'indermarket', label: '인더마켓' },
  { value: 'direct', label: '직접입력' },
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

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFile(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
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
    <div className="space-y-5">
      {/* 채널 선택 */}
      <div className="space-y-1.5">
        <Label htmlFor="import-channel" className="text-sm font-medium text-slate-700">
          채널 선택 <span className="text-red-500">*</span>
        </Label>
        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger id="import-channel" className="w-full">
            <SelectValue placeholder="채널을 선택하세요" />
          </SelectTrigger>
          <SelectContent>
            {CHANNELS.map((ch) => (
              <SelectItem key={ch.value} value={ch.value}>
                {ch.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 지원 채널 안내 */}
      <div>
        <p className="mb-2 text-xs text-slate-500">지원 채널</p>
        <div className="flex flex-wrap gap-1.5">
          {CHANNELS.map((ch) => (
            <Badge
              key={ch.value}
              variant="outline"
              className="bg-slate-50 text-xs text-slate-600"
            >
              {ch.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* 파일 업로드 영역 */}
      <div>
        <Label className="mb-1.5 block text-sm font-medium text-slate-700">
          파일 선택 <span className="text-red-500">*</span>
        </Label>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !selectedFile && fileInputRef.current?.click()}
          className={`relative flex min-h-36 flex-col items-center justify-center rounded-lg border-2 border-dashed transition-all ${
            dragOver
              ? 'border-blue-400 bg-blue-50'
              : selectedFile
                ? 'border-green-400 bg-green-50'
                : 'cursor-pointer border-slate-300 hover:border-slate-400 hover:bg-slate-50'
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
            <div className="flex items-center gap-3 p-4">
              <FileSpreadsheet className="h-8 w-8 flex-shrink-0 text-green-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-green-800">{selectedFile.name}</p>
                <p className="mt-0.5 text-xs text-green-600">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={clearFile}
                className="rounded-full p-1 text-green-600 hover:bg-green-100"
                aria-label="파일 제거"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 p-8 text-center">
              <Upload className="h-10 w-10 text-slate-300" />
              <div>
                <p className="font-medium text-slate-600">
                  {dragOver ? '파일을 놓으세요' : '파일을 여기에 드래그하거나 클릭하여 선택'}
                </p>
                <p className="mt-1 text-sm text-slate-400">지원 형식: xlsx, xls, csv</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 오류 메시지 */}
      {error && (
        <p className="flex items-center gap-1.5 text-sm text-red-600">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
          {error}
        </p>
      )}

      {/* 미리보기 버튼 */}
      <Button
        onClick={handlePreview}
        disabled={isLoading || !channel || !selectedFile}
        className="w-full"
        size="lg"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            파싱 중...
          </span>
        ) : (
          '미리보기'
        )}
      </Button>
    </div>
  )
}
