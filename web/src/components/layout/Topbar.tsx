import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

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
  '/support': 'Contact Support',
}

function getInitials(fullName?: string): string {
  if (!fullName) return 'PH'
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PH'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const title = pageNames[location.pathname] ?? 'Dashboard'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-slate-600 lg:hidden" aria-label="Open menu">
          <Menu size={23} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {user ? `Welcome back, ${user.fullName}.` : "Welcome back. Here's what's happening today."}
          </p>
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
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            {getInitials(user?.fullName)}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">{user?.fullName ?? 'Account owner'}</p>
            <p className="text-xs text-slate-500">{user?.businessName ?? user?.role ?? 'Merchant'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="ml-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-red-600"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
