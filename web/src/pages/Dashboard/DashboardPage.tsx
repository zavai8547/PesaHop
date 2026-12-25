import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Coins,
  CreditCard,
  Plus,
  RefreshCw,
  Send,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { ApiError } from '../../services/api'
import { fetchMerchantOverview, type MerchantOverviewResponse } from '../../services/overview'

const money = (amount: number) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 2,
  }).format(amount)

const formatDate = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function DashboardPage() {
  const [days, setDays] = useState<7 | 30 | 90>(7)
  const [data, setData] = useState<MerchantOverviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    fetchMerchantOverview(days)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load dashboard overview.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [days, reloadTick])

  const series = data?.collectionSeries ?? []
  const channels = data?.channels ?? []
  const recent = data?.recentTransactions ?? []

  return (
    <>
      <PageHeader
        title="Dashboard overview"
        description="Track your collections, balances, and payment activity."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/payment-links" className="primary-button">
              <Plus size={16} /> Create payment link
            </Link>
            <Link to="/direct-requests" className="secondary-button">
              <Send size={16} /> Send STK Push
            </Link>
          </div>
        }
      />

      {error && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => {
              setLoading(true)
              setReloadTick((t) => t + 1)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total collected"
          value={loading && !data ? '—' : money(data?.totalCollected ?? 0)}
          change={`${data?.successfulPaymentsCount ?? 0} paid`}
          note="Successful collections"
          icon={Banknote}
        />
        <StatCard
          title="Available balance"
          value={loading && !data ? '—' : money(data?.availableBalance ?? 0)}
          change="Wallet balance"
          note="Ready for withdrawal"
          icon={Wallet}
        />
        <StatCard
          title="Pending collections"
          value={loading && !data ? '—' : money(data?.pendingCollections ?? 0)}
          change={`${data?.pendingPaymentsCount ?? 0} payments`}
          note="Awaiting confirmation"
          icon={CreditCard}
          positive={false}
        />
        <StatCard
          title="Service tokens"
          value={loading && !data ? '—' : (data?.tokenBalance ?? 0).toLocaleString('en-KE')}
          change={`1 token = KES ${data?.tokenPriceKes ?? 1}`}
          note="Available credits"
          icon={Coins}
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Collection analytics</h3>
              <p className="mt-1 text-xs text-slate-500">
                Your collection activity over the last {days} days
              </p>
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
          <div className="mt-6 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="collectionFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                />
                <Tooltip formatter={(value) => money(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#collectionFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <h3 className="font-bold text-slate-900">Collection channels</h3>
          <p className="mt-1 text-xs text-slate-500">How customers are paying you</p>
          <div className="mt-7 space-y-6">
            {channels.map((ch) => (
              <div key={ch.channel}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{ch.channel}</span>
                  <span className="text-slate-500">{ch.percentage}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full ${ch.channel === 'M-Pesa' ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    style={{ width: `${ch.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Total successful payments</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {(data?.successfulPaymentsCount ?? 0).toLocaleString('en-KE')}
            </p>
            <p className="mt-1 text-xs text-emerald-600">Across payment channels</p>
          </div>
        </div>
      </section>

      <section className="panel mt-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Recent transactions</h3>
            <p className="mt-1 text-xs text-slate-500">Your latest payment activity</p>
          </div>
          <Link to="/transactions" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Reference</th>
                <th className="pb-3 font-medium">Method</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 text-right font-medium">Amount</th>
                <th className="pb-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((transaction) => (
                <tr key={transaction.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4 text-sm font-semibold text-slate-800">{transaction.customerName}</td>
                  <td className="py-4 font-mono text-xs text-slate-500">{transaction.reference}</td>
                  <td className="py-4 text-sm text-slate-600">{transaction.method}</td>
                  <td className="py-4 text-xs text-slate-500">{formatDate(transaction.createdAt)}</td>
                  <td className="py-4 text-right text-sm font-semibold tabular-nums text-slate-800">
                    {money(transaction.amount)}
                  </td>
                  <td className="py-4 text-right">
                    <span
                      className={`status-pill ${
                        transaction.status === 'Successful'
                          ? 'status-success'
                          : transaction.status === 'Pending'
                            ? 'status-pending'
                            : 'status-failed'
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    No transactions yet. Create a payment link or send an STK Push to get started.
                  </td>
                </tr>
              )}
              {loading && recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    Loading recent activity...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/payment-links" className="quick-action">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ArrowDownLeft size={22} />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900">Collect with a payment link</p>
            <p className="mt-1 text-xs text-slate-500">Create and share a reusable payment link.</p>
          </div>
          <ArrowUpRight size={18} className="text-slate-400" />
        </Link>
        <Link to="/direct-requests" className="quick-action">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Send size={22} />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900">Request an M-Pesa payment</p>
            <p className="mt-1 text-xs text-slate-500">Send an STK Push to a customer's phone.</p>
          </div>
          <ArrowUpRight size={18} className="text-slate-400" />
        </Link>
      </div>
    </>
  )
}
