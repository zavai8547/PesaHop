import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import {
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  Wallet,
  Banknote,
  Coins,
  ShieldCheck,
  LifeBuoy,
  BarChart3,
  Megaphone,
  Plug,
  Tags,
  ChartNoAxesCombined,
  ClipboardList,
  UserCog,
  Settings,
  ChevronLeft,
  X,
  LogOut,
  Building2,
} from 'lucide-react'

interface AdminSidebarProps {
  open: boolean
  onClose: () => void
}

const navigation = [
  {
    title: 'OVERVIEW',
    badge: null as string | null,
    items: [
      { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    ],
  },
  {
    title: 'PLATFORM MANAGEMENT',
    badge: null as string | null,
    items: [
      { label: 'Merchants', path: '/admin/merchants', icon: Users },
      { label: 'Transactions', path: '/admin/transactions', icon: ArrowLeftRight },
      { label: 'Withdrawals', path: '/admin/withdrawals', icon: Banknote },
      { label: 'Wallets', path: '/admin/wallets', icon: Wallet },
      { label: 'Tokens', path: '/admin/tokens', icon: Coins },
      { label: 'Verification', path: '/admin/verification', icon: ShieldCheck },
    ],
  },
  {
    title: 'CUSTOMER SUPPORT',
    badge: 'New' as string | null,
    items: [
      { label: 'Support Tickets', path: '/admin/support-tickets', icon: LifeBuoy },
      { label: 'Support Analytics', path: '/admin/support-analytics', icon: BarChart3 },
      { label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    ],
  },
  {
    title: 'CONFIGURATION',
    badge: null as string | null,
    items: [
      { label: 'Payment providers', path: '/admin/providers', icon: Plug },
      { label: 'Fees & pricing', path: '/admin/pricing', icon: Tags },
      { label: 'Reports', path: '/admin/reports', icon: ChartNoAxesCombined },
    ],
  },
  {
    title: 'ADMINISTRATION',
    badge: null as string | null,
    items: [
      { label: 'Audit logs', path: '/admin/audit-logs', icon: ClipboardList },
      { label: 'Admin users', path: '/admin/users', icon: UserCog },
      { label: 'Settings', path: '/admin/settings', icon: Settings },
    ],
  },
]

export default function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.fullName ?? 'SA')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'SA'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#0B1D35] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <NavLink to="/admin" className="flex items-center gap-3" onClick={onClose}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5A15A] text-[#0B1D35]">
              <Building2 size={22} />
            </div>
            <div>
              <p className="text-lg font-bold tracking-wide">PesaHop</p>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#E0C17E]">
                Administration
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.title}>
              <div className="mb-3 flex items-center justify-between px-3">
                <p className="text-[10px] font-bold tracking-[1.8px] text-slate-400">
                  {group.title}
                </p>
                {group.badge && (
                  <span className="rounded-full bg-[#C5A15A]/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#E0C17E]">
                    {group.badge}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={'end' in item ? item.end : false}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? 'bg-[#C5A15A] text-[#0B1D35] shadow-lg shadow-black/10'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft size={18} />
            Return to merchant portal
          </NavLink>

          <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C5A15A] text-sm font-bold text-[#0B1D35]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.fullName ?? 'Platform Admin'}</p>
              <p className="text-xs text-slate-400">{user?.role ?? 'Administrator'}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Log out"
              aria-label="Log out"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

