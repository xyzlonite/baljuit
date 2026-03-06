'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingCart,
  Upload,
  Package,
  Building2,
  FileText,
  FilePlus,
  BarChart3,
  MessageCircle,
  Plug,
  Settings,
  Menu,
  X,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { handleSignOut } from '@/app/actions/auth'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const navItems: NavItem[] = [
  { href: '/', label: '대시보드', icon: LayoutDashboard },
  { href: '/orders', label: '주문 관리', icon: ShoppingCart },
  { href: '/orders/import', label: '주문 임포트', icon: Upload },
  { href: '/products', label: '상품 관리', icon: Package },
  { href: '/suppliers', label: '공급업체', icon: Building2 },
  { href: '/purchase-orders', label: '발주서', icon: FileText },
  { href: '/purchase-orders/generate', label: '발주서 생성', icon: FilePlus },
  { href: '/settlements', label: '정산', icon: BarChart3 },
  { href: '/cs-memos', label: 'CS 메모', icon: MessageCircle },
  { href: '/integrations', label: '채널 연동', icon: Plug },
  { href: '/settings/notifications', label: '설정', icon: Settings },
]

interface SidebarProps {
  userEmail?: string | null
}

export function Sidebar({ userEmail }: SidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(href)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* 로고 */}
      <div className="flex h-14 items-center px-6 border-b border-slate-700">
        <Link href="/" className="text-xl font-bold text-white tracking-tight">
          발주잇
        </Link>
        <span className="ml-2 text-xs text-slate-400 hidden lg:block">발주 관리 시스템</span>
      </div>

      {/* 네비게이션 */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* 하단 사용자 정보 */}
      <div className="border-t border-slate-700 p-4">
        {userEmail && (
          <p className="text-xs text-slate-400 truncate mb-3 px-1">{userEmail}</p>
        )}
        <form action={handleSignOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            로그아웃
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <>
      {/* 모바일 햄버거 버튼 */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed top-3 left-4 z-50 lg:hidden bg-slate-900 text-white p-2 rounded-md"
        aria-label="메뉴 열기"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* 모바일 오버레이 */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 모바일 드로어 */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-64 bg-slate-900 text-white transition-transform duration-300 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute right-4 top-4 text-slate-400 hover:text-white"
          aria-label="메뉴 닫기"
        >
          <X className="h-5 w-5" />
        </button>
        {sidebarContent}
      </aside>

      {/* 데스크톱 사이드바 */}
      <aside className="hidden lg:fixed lg:left-0 lg:top-0 lg:z-40 lg:flex lg:h-full lg:w-64 lg:flex-col bg-slate-900 text-white">
        {sidebarContent}
      </aside>
    </>
  )
}
