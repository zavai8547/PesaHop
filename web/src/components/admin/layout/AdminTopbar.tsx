import { Bell, Menu, Search } from 'lucide-react'

interface AdminTopbarProps {
  onMenuClick: () => void
}

export default function AdminTopbar({ onMenuClick }: AdminTopbarProps) {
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
          <span className="font-semibold text-[#0B1D35]">Overview</span>
        </div>

        <div className="sm:hidden">
          <p className="text-sm font-bold text-[#0B1D35]">PesaHop Admin</p>
          <p className="text-[11px] text-slate-500">Platform control centre</p>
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
            aria-label="Notifications unavailable in demo"
            title="Notifications will be connected to the backend"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-500"
          >
            <Bell size={18} />
          </button>
        </div>

        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#0B1D35] text-xs font-bold text-[#E0C17E] sm:flex">
          SA
        </div>
      </div>
    </header>
  )
}

