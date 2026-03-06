import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { OrderForm } from '@/components/orders/OrderForm'

export default async function NewOrderPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">주문 등록</h1>
        <p className="mt-1 text-sm text-slate-500">새로운 주문을 수동으로 등록합니다</p>
      </div>
      <OrderForm />
    </div>
  )
}
