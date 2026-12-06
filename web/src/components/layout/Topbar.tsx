import { Bell, Menu, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'

interface TopbarProps {
  onMenuClick: () => void
}

const pageNames: Record<string, string> = {
  '/dashboard': 'Overview',
  '/payment-links': 'Payment Links',
  '/direct-requests': 'Direct Requests',
  '/transactions': 'Transactions',
  '/wallet': 'Wallet',
  '/tokens': 'Service Tokens',
  '/withdrawals': 'Withdrawals',
  '/settings': 'Settings',
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation()
  const title = pageNames[location.pathname] ?? 'Dashboard'

  return (
    <header className="topbar">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-slate-600 lg:hidden" aria-label="Open menu">
          <Menu size={23} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">Welcome back. Here's what's happening today.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 md:flex">
          <Search size={16} className="text-slate-400" />
          <input className="w-36 text-sm outline-none" placeholder="Search..." />
          <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-400">⌘ K</span>
        </div>
        <button className="relative text-slate-500" aria-label="Notifications">
          <Bell size={20} />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-white bg-emerald-500" />
        </button>
        <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">RZ</div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">Account owner</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  )
}
