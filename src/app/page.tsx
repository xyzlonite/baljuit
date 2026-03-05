import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold">발주잇</h1>
      <p className="mt-4 text-xl text-slate-600">소규모 셀러를 위한 경량 발주 관리 도구</p>
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href="/integrations">채널 연동 관리</Link>
        </Button>
      </div>
    </main>
  )
}
