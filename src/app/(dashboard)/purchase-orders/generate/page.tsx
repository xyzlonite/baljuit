'use client'

import { useState } from 'react'
import Link from 'next/link'
import { GenerateForm } from '@/components/purchase-orders/GenerateForm'
import { CheckCircle2, ChevronLeft, ClipboardList, FileText, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Step = 'form' | 'preview' | 'done'

// Step indicator 컴포넌트
function StepIndicator({ current }: { current: Step }) {
  const steps: { id: Step; label: string; icon: React.ReactNode }[] = [
    { id: 'form', label: '기간 선택', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'preview', label: '미리보기', icon: <FileText className="h-4 w-4" /> },
    { id: 'done', label: '발송 완료', icon: <Send className="h-4 w-4" /> },
  ]

  const stepOrder: Step[] = ['form', 'preview', 'done']
  const currentIdx = stepOrder.indexOf(current)

  return (
    <div className="flex items-center gap-2">
      {steps.map((step, idx) => {
        const isDone = idx < currentIdx
        const isActive = idx === currentIdx
        return (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isDone
                  ? 'bg-green-100 text-green-700'
                  : isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : step.icon}
              {step.label}
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`mx-2 h-px w-8 transition-colors ${
                  isDone ? 'bg-green-300' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function GeneratePurchaseOrderPage() {
  const [step, setStep] = useState<Step>('form')
  const [generatedId, setGeneratedId] = useState<string | null>(null)

  const handleGenerated = (orderId: string) => {
    setGeneratedId(orderId)
    setStep('preview')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* 헤더 */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link
            href="/purchase-orders"
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">발주서 생성</h1>
        </div>
        <StepIndicator current={step} />
      </div>

      {/* Step 1: 기간 선택 */}
      {step === 'form' && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">
            발주 기간을 선택하세요
          </h2>
          <GenerateForm onGenerated={handleGenerated} />
        </div>
      )}

      {/* Step 2: 미리보기 - 발주서 상세 페이지로 이동 */}
      {step === 'preview' && generatedId && (
        <div className="space-y-4">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-800">발주서가 생성되었습니다</p>
              <p className="text-sm text-green-700 mt-1">
                발주서 상세 페이지에서 수량을 조정하고 이메일로 발송할 수 있습니다.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link href={`/purchase-orders/${generatedId}`}>
                <FileText className="h-4 w-4 mr-2" />
                발주서 확인
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/purchase-orders">
                목록으로
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
