import { Bell, Menu, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'

interface AdminTopbarProps {
  onMenuClick: () => void
}

const routeTitles: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/merchants': 'Merchants',
  '/admin/transactions': 'Transactions',
  '/admin/withdrawals': 'Withdrawals',
  '/admin/wallets': 'Wallets',
  '/admin/tokens': 'Tokens',
  '/admin/verification': 'Verification',
  '/admin/support-tickets': 'Support Tickets',
  '/admin/support-analytics': 'Support Analytics',
  '/admin/announcements': 'Announcements',
  '/admin/providers': 'Payment providers',
  '/admin/pricing': 'Fees & pricing',
  '/admin/reports': 'Reports',
  '/admin/audit-logs': 'Audit logs',
  '/admin/users': 'Admin users',
  '/admin/settings': 'Settings',
}

export default function AdminTopbar({ onMenuClick }: AdminTopbarProps) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const title = routeTitles[pathname] ?? 'Overview'
  const initials = (user?.fullName ?? 'SA')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'SA'

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
          <span>Administration</span>
          <span>/</span>
          <span className="font-semibold text-[#0B1D35]">{title}</span>
        </div>

        <div className="sm:hidden">
          <p className="text-sm font-bold text-[#0B1D35]">PesaHop Admin</p>
          <p className="text-[11px] text-slate-500">{title}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
          <Search size={16} className="text-slate-400" />
          <span className="text-xs text-slate-400">Platform search coming soon</span>
        </div>

        <div className="relative">
          <button
            type="button"
            disabled
            aria-label="Notifications unavailable"
            title="Notifications will be connected to the backend"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-500"
          >
            <Bell size={18} />
          </button>
        </div>

        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#0B1D35] text-xs font-bold text-[#E0C17E] sm:flex">
          {initials}
        </div>
      </div>
    </header>
  )
}

