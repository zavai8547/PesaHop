import { useEffect, useState } from 'react'
import {
  Activity,
  Banknote,
  CircleDollarSign,
  Clock3,
  Coins,
  CreditCard,
  MessageSquare,
  RefreshCw,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ApiError } from '../../../services/api'
import { fetchAdminOverview, type AdminOverviewDto } from '../../../services/admin/adminApiService'

const formatKes = (value: number) =>
  `KES ${value.toLocaleString('en-KE', { maximumFractionDigits: 2 })}`

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Successful: 'bg-emerald-50 text-emerald-700',
    Pending: 'bg-amber-50 text-amber-700',
    Failed: 'bg-red-50 text-red-700',
  }

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  )
}

export default function AdminOverviewPage() {
  const [days, setDays] = useState<7 | 30 | 90>(7)
  const [data, setData] = useState<AdminOverviewDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    fetchAdminOverview(days)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load platform overview.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [days, reloadTick])

  const stats = [
    {
      label: 'Total accounts',
      value: (data?.totalMerchants ?? 0).toLocaleString('en-KE'),
      note: `${data?.activeMerchants ?? 0} active`,
      icon: Users,
    },
    {
      label: 'Total collections',
      value: formatKes(data?.totalCollections ?? 0),
      note: 'Successful payments',
      icon: CircleDollarSign,
    },
    {
      label: 'Transactions',
      value: (data?.totalTransactions ?? 0).toLocaleString('en-KE'),
      note: 'All payment attempts',
      icon: CreditCard,
    },
    {
      label: 'Pending withdrawals',
      value: formatKes(data?.pendingWithdrawalsAmount ?? 0),
      note: `${data?.pendingWithdrawalsCount ?? 0} requests awaiting completion`,
      icon: Banknote,
    },
  ]

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-slate-500">Platform operations</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1D35] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor PesaHop activity across merchants, payments, withdrawals, and support.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true)
            setReloadTick((t) => t + 1)
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1D35]/5 text-[#0B1D35]">
                <Icon size={21} />
              </div>
              <p className="mt-5 text-sm text-slate-500">{stat.label}</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-[#0B1D35]">
                {loading && !data ? '—' : stat.value}
              </h2>
              <p className="mt-1 text-xs text-slate-400">{stat.note}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-[#0B1D35]">Collection performance</h2>
              <p className="mt-1 text-xs text-slate-500">Successful collection volume over the last {days} days</p>
            </div>
            <select
              value={days}
              onChange={(event) => {
                setLoading(true)
                setDays(Number(event.target.value) as 7 | 30 | 90)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.collectionSeries ?? []} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="collectionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A15A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9EDF2" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickFormatter={(value) => (value >= 1000 ? `${Math.round(value / 1000)}k` : String(value))}
                />
                <Tooltip
                  formatter={(value) => [formatKes(Number(value)), 'Collections']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#C5A15A"
                  strokeWidth={3}
                  fill="url(#collectionGradient)"
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-[#0B1D35]">Transaction health</h2>
          <p className="mt-1 text-xs text-slate-500">Payment status distribution</p>

          <div className="mt-7 space-y-6">
            {(data?.statusHealth ?? []).map((item) => {
              const color =
                item.status === 'Successful'
                  ? 'bg-emerald-500'
                  : item.status === 'Pending'
                    ? 'bg-amber-400'
                    : 'bg-red-400'
              return (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600">{item.status}</span>
                    <span className="font-semibold text-[#0B1D35]">{item.count.toLocaleString('en-KE')}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${item.percentage}%` }} />
                  </div>
                  <p className="mt-1 text-right text-[11px] text-slate-400">{item.percentage}%</p>
                </div>
              )
            })}
          </div>

          <Link to="/admin/withdrawals" className="mt-8 block rounded-xl bg-[#0B1D35] p-4 text-white transition hover:bg-[#142b4c]">
            <div className="flex items-center gap-2 text-[#E0C17E]">
              <Clock3 size={17} />
              <span className="text-xs font-semibold">Needs attention</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{data?.pendingWithdrawalsCount ?? 0} withdrawals</p>
            <p className="mt-1 text-xs text-slate-300">Open withdrawals queue →</p>
          </Link>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
          <div>
            <h2 className="font-bold text-[#0B1D35]">Recent transactions</h2>
            <p className="mt-1 text-xs text-slate-500">Latest activity across the platform</p>
          </div>
          <Link to="/admin/transactions" className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200">
            View all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recentTransactions ?? []).map((tx) => (
                <tr key={tx.id} className="text-sm hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-[#0B1D35]">{tx.reference}</td>
                  <td className="px-5 py-4 text-slate-600">{tx.merchantName}</td>
                  <td className="px-5 py-4 text-slate-600">{tx.method}</td>
                  <td className="px-5 py-4 font-semibold tabular-nums text-[#0B1D35]">{formatKes(tx.amount)}</td>
                  <td className="px-5 py-4"><StatusBadge status={tx.status} /></td>
                  <td className="px-5 py-4 text-xs text-slate-400">
                    {new Date(tx.createdAt).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
              {!loading && (data?.recentTransactions.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    No transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link to="/admin/support-tickets" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0B1D35]">Open support tickets</h3>
            <MessageSquare className="text-slate-400" size={20} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#0B1D35]">{data?.openSupportTickets ?? 0}</p>
          <p className="mt-1 text-xs text-slate-400">Open or in review</p>
        </Link>

        <Link to="/admin/tokens" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0B1D35]">Service tokens issued</h3>
            <Coins className="text-slate-400" size={20} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#0B1D35]">{(data?.totalTokenBalance ?? 0).toLocaleString('en-KE')}</p>
          <p className="mt-1 text-xs text-slate-400">Active balance across accounts</p>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0B1D35]">Platform status</h3>
            <Activity className="text-emerald-600" size={20} />
          </div>
          <p className="mt-4 text-lg font-bold text-emerald-700">Operational</p>
          <p className="mt-1 text-xs text-slate-400">API connected and responding</p>
        </div>
      </section>
    </div>
  )
}
