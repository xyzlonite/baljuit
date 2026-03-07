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

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: '주문',
    items: [
      { href: '/', label: '주문 관리', icon: ShoppingCart },
      { href: '/orders/import', label: '주문 임포트', icon: Upload },
    ],
  },
  {
    label: '상품/공급',
    items: [
      { href: '/products', label: '상품 관리', icon: Package },
      { href: '/suppliers', label: '공급업체', icon: Building2 },
    ],
  },
  {
    label: '발주',
    items: [
      { href: '/purchase-orders', label: '발주서', icon: FileText },
      { href: '/purchase-orders/generate', label: '발주서 생성', icon: FilePlus },
    ],
  },
  {
    label: '정산/CS',
    items: [
      { href: '/settlements', label: '정산', icon: BarChart3 },
      { href: '/cs-memos', label: 'CS 메모', icon: MessageCircle },
    ],
  },
  {
    label: '연동/설정',
    items: [
      { href: '/integrations', label: '채널 연동', icon: Plug },
      { href: '/settings/notifications', label: '설정', icon: Settings },
    ],
  },
]

// 대시보드 단독 항목 (그룹 외)
const dashboardItem: NavItem = {
  href: '/',
  label: '대시보드',
  icon: LayoutDashboard,
}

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

  const avatarLetter = userEmail ? userEmail.charAt(0).toUpperCase() : '?'

  const NavLink = ({ item }: { item: NavItem }) => {
    const Icon = item.icon
    const active = isActive(item.href)
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={() => setMobileOpen(false)}
          className={cn(
            'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150',
            active
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          )}
        >
          {active && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 bg-indigo-400 rounded-r" />
          )}
          <Icon className="h-4 w-4 shrink-0" />
          {item.label}
        </Link>
      </li>
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* 로고 */}
      <div className="flex h-14 items-center gap-2.5 px-5 border-b border-slate-700/60">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-indigo-600">
          <Package className="h-4 w-4 text-white" />
        </div>
        <Link href="/" className="text-lg font-bold text-white tracking-tight">
          발주잇
        </Link>
      </div>

      {/* 네비게이션 */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {/* 대시보드 단독 항목 */}
        <ul className="space-y-1">
          <NavLink item={dashboardItem} />
        </ul>

        {/* 그룹별 네비게이션 */}
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* 하단 사용자 정보 */}
      <div className="border-t border-slate-700/60 p-4">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold shrink-0">
            {avatarLetter}
          </div>
          {userEmail && (
            <p className="text-xs text-slate-400 truncate">{userEmail}</p>
          )}
        </div>
        <form action={handleSignOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors duration-150"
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
          className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors duration-150"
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

// 모바일 토글 버튼 — DashboardLayout의 상단 헤더에서 사용
export function SidebarToggleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-2 rounded-md text-slate-600 hover:bg-slate-100 transition-colors duration-150"
      aria-label="메뉴 열기"
    >
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
      </svg>
    </button>
  )
}
