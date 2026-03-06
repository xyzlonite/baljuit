export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { IntegrationCard } from '@/components/integrations/IntegrationCard'
import { getIntegrationsByUser } from '@/lib/db/queries/integrations'
import { Plus, Plug, ShoppingBag } from 'lucide-react'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function IntegrationsPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const integrations = await getIntegrationsByUser(session.user.id).catch(() => [])

  // 연동된 채널 ID 목록
  const connectedChannels = new Set(integrations.map((i) => i.channel))

  // 지원 가능한 채널 목록 (향후 확장용)
  const availableChannels = [
    {
      id: 'inthemarket',
      name: '인더마켓 (온누리몰)',
      description: '온누리몰 판매 채널의 주문, 상품, 리뷰를 자동 수집합니다',
      href: '/integrations/inthemarket',
    },
  ]

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">채널 연동</h1>
          <p className="mt-1 text-sm text-slate-500">
            판매 채널을 연동하여 주문·상품·리뷰를 자동으로 수집합니다
          </p>
        </div>
      </div>

      {/* 연동된 채널 */}
      {integrations.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-base font-semibold text-slate-700">연동된 채널</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {integrations.map((integration) => (
              <IntegrationCard
                key={integration.id}
                id={integration.id}
                channel={integration.channel}
                autoSyncEnabled={integration.autoSyncEnabled ?? false}
                lastSyncedAt={integration.lastSyncedAt}
                lastSyncStatus={integration.lastSyncStatus}
              />
            ))}
          </div>
        </section>
      )}

      {/* 연동 가능한 채널 */}
      <section>
        <h2 className="mb-4 text-base font-semibold text-slate-700">
          {integrations.length > 0 ? '추가 연동 가능한 채널' : '연동 가능한 채널'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {availableChannels.map((channel) => {
            const isConnected = connectedChannels.has(channel.id)
            return (
              <Card key={channel.id} className={isConnected ? 'opacity-60' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                        <ShoppingBag className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">{channel.name}</CardTitle>
                      </div>
                    </div>
                    {isConnected && (
                      <Badge variant="success" className="text-xs">연결됨</Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs">{channel.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    asChild
                    variant={isConnected ? 'outline' : 'default'}
                    size="sm"
                    className="gap-2"
                  >
                    <Link href={channel.href}>
                      {isConnected ? (
                        <>
                          <Plug className="h-3.5 w-3.5" />
                          설정 변경
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          연동 시작
                        </>
                      )}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}

          {/* 향후 추가 예정 채널 placeholder */}
          <Card className="border-dashed opacity-50">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                  <ShoppingBag className="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <CardTitle className="text-sm text-slate-400">더 많은 채널</CardTitle>
                </div>
              </div>
              <CardDescription className="text-xs">추가 채널 연동을 준비 중입니다</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" size="sm" disabled className="gap-2">
                <Plus className="h-3.5 w-3.5" />
                준비 중
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
