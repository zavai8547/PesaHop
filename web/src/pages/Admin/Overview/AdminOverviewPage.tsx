import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Users,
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

const stats = [
  {
    label: 'Total merchants',
    value: '1,284',
    change: '+12.8%',
    positive: true,
    icon: Users,
    description: 'Registered accounts',
  },
  {
    label: 'Total collections',
    value: 'KES 8.42M',
    change: '+8.4%',
    positive: true,
    icon: CircleDollarSign,
    description: 'Demo collected volume',
  },
  {
    label: 'Transactions',
    value: '24,891',
    change: '+15.2%',
    positive: true,
    icon: CreditCard,
    description: 'All payment attempts',
  },
  {
    label: 'Pending withdrawals',
    value: 'KES 284K',
    change: '18 requests',
    positive: false,
    icon: Banknote,
    description: 'Awaiting review',
  },
]

const collectionData = [
  { day: 'Mon', collections: 420000 },
  { day: 'Tue', collections: 580000 },
  { day: 'Wed', collections: 510000 },
  { day: 'Thu', collections: 760000 },
  { day: 'Fri', collections: 690000 },
  { day: 'Sat', collections: 920000 },
  { day: 'Sun', collections: 840000 },
]

const recentActivity = [
  { reference: 'TXN-80421', merchant: 'Greenfield Events', method: 'M-Pesa', amount: 'KES 12,500', status: 'Successful', time: '2 mins ago' },
  { reference: 'TXN-80420', merchant: 'Urban Collections', method: 'Card', amount: 'KES 4,800', status: 'Pending', time: '8 mins ago' },
  { reference: 'TXN-80419', merchant: 'Hope Foundation', method: 'M-Pesa', amount: 'KES 25,000', status: 'Successful', time: '14 mins ago' },
  { reference: 'TXN-80418', merchant: 'Kilimani Supplies', method: 'M-Pesa', amount: 'KES 2,300', status: 'Failed', time: '21 mins ago' },
  { reference: 'TXN-80417', merchant: 'Event House Kenya', method: 'Card', amount: 'KES 8,000', status: 'Successful', time: '35 mins ago' },
]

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
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-slate-500">Platform operations</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1D35] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your PesaHop platform from one place.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
          <Activity size={15} className="text-amber-700" />
          <span className="text-xs font-semibold text-amber-800">DEMO DATA</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          const TrendIcon = stat.positive ? ArrowUpRight : ArrowDownRight

          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1D35]/5 text-[#0B1D35]">
                  <Icon size={21} />
                </div>
                <span className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                  stat.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  <TrendIcon size={13} />
                  {stat.change}
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-500">{stat.label}</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1D35]">
                {stat.value}
              </h2>
              <p className="mt-1 text-xs text-slate-400">{stat.description}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-[#0B1D35]">Collection performance</h2>
              <p className="mt-1 text-xs text-slate-500">Illustrative weekly collection volume</p>
            </div>
            <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-500">
              Last 7 days
            </span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={collectionData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="collectionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A15A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9EDF2" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip
                  formatter={(value) => [`KES ${Number(value).toLocaleString('en-KE')}`, 'Collections']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="collections"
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
          <p className="mt-1 text-xs text-slate-500">Illustrative payment status distribution</p>

          <div className="mt-7 space-y-6">
            {[
              { label: 'Successful', count: '21,428', percentage: 86, color: 'bg-emerald-500' },
              { label: 'Pending', count: '2,218', percentage: 9, color: 'bg-amber-400' },
              { label: 'Failed', count: '1,245', percentage: 5, color: 'bg-red-400' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold text-[#0B1D35]">{item.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.percentage}%` }} />
                </div>
                <p className="mt-1 text-right text-[11px] text-slate-400">{item.percentage}%</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-[#0B1D35] p-4 text-white">
            <div className="flex items-center gap-2 text-[#E0C17E]">
              <Clock3 size={17} />
              <span className="text-xs font-semibold">Needs attention</span>
            </div>
            <p className="mt-2 text-2xl font-bold">18 withdrawals</p>
            <p className="mt-1 text-xs text-slate-300">Illustrative requests awaiting review.</p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
          <div>
            <h2 className="font-bold text-[#0B1D35]">Recent transactions</h2>
            <p className="mt-1 text-xs text-slate-500">Illustrative platform activity</p>
          </div>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            Sample records
          </span>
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
                <th className="px-5 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentActivity.map((transaction) => (
                <tr key={transaction.reference} className="text-sm hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-[#0B1D35]">{transaction.reference}</td>
                  <td className="px-5 py-4 text-slate-600">{transaction.merchant}</td>
                  <td className="px-5 py-4 text-slate-600">{transaction.method}</td>
                  <td className="px-5 py-4 font-semibold text-[#0B1D35]">{transaction.amount}</td>
                  <td className="px-5 py-4"><StatusBadge status={transaction.status} /></td>
                  <td className="px-5 py-4 text-xs text-slate-400">{transaction.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#0B1D35]">Payment providers</h3>
              <p className="mt-1 text-xs text-slate-500">Integration status preview</p>
            </div>
            <CreditCard className="text-slate-400" size={22} />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-600">Provider connections</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Not connected</span>
          </div>
          <p className="mt-3 text-xs text-slate-400">Live provider monitoring will be added after API integration.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#0B1D35]">Platform monitoring</h3>
              <p className="mt-1 text-xs text-slate-500">Application health preview</p>
            </div>
            <Activity className="text-slate-400" size={22} />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-600">Backend monitoring</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Awaiting integration</span>
          </div>
          <p className="mt-3 text-xs text-slate-400">Actual API health checks will replace this preview.</p>
        </div>
      </section>
    </div>
  )
}

