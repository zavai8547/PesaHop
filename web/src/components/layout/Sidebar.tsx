import {
  LayoutDashboard,
  Link2,
  Smartphone,
  ArrowLeftRight,
  Wallet,
  Coins,
  Banknote,
  Settings,
  LifeBuoy,
  X,
  Zap,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const navigation = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Payment Links', path: '/payment-links', icon: Link2 },
  { label: 'Direct Requests', path: '/direct-requests', icon: Smartphone },
  { label: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
]

const accountNavigation = [
  { label: 'Wallet', path: '/wallet', icon: Wallet },
  { label: 'Service Tokens', path: '/tokens', icon: Coins },
  { label: 'Withdrawals', path: '/withdrawals', icon: Banknote },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Zap size={21} fill="currentColor" />
          </div>

          <div>
            <p className="text-lg font-bold tracking-[2px] text-white">
              PAYFLOW
            </p>
            <p className="text-[10px] uppercase tracking-[2px] text-slate-400">
              Payments platform
            </p>
          </div>

          <button
            onClick={onClose}
            className="ml-auto text-slate-400 transition hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* Scrollable navigation */}
        <div className="sidebar-content">
          <div>
            <p className="sidebar-label">WORKSPACE</p>

            <nav className="mt-3 space-y-1">
              {navigation.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                  }
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="mt-9">
            <p className="sidebar-label">FINANCIAL</p>

            <nav className="mt-3 space-y-1">
              {accountNavigation.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                  }
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Fixed assistance section */}
        <div className="sidebar-support">
          <p className="text-sm font-semibold text-white">
            Need assistance?
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            Our support team is here to help you.
          </p>

          <NavLink
            to="/support"
            onClick={onClose}
            className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#C5A15A] transition hover:text-[#E0C17E]"
          >
            <LifeBuoy size={15} />
            Contact support →
          </NavLink>
        </div>
      </aside>
    </>
  )
}

