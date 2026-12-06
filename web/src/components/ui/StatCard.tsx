import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  change: string
  note: string
  icon: LucideIcon
  positive?: boolean
}

export default function StatCard({ title, value, change, note, icon: Icon, positive = true }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className={`font-semibold ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>{change}</span>
        <span className="text-slate-400">{note}</span>
      </div>
    </div>
  )
}
