import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { GenerateForm } from '@/components/purchase-orders/GenerateForm'

export default async function GeneratePurchaseOrderPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">발주서 생성</h1>
        <p className="mt-1 text-sm text-slate-500">
          기간을 선택하면 대기 중인 주문을 공급업체별로 집계하여 발주서를 자동 생성합니다.
        </p>
      </div>
      <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-6">
        <GenerateForm />
      </div>
    </div>
  )
}
