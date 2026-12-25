import { useEffect, useState } from 'react'
import { Download, FileBarChart, RefreshCw, TrendingUp } from 'lucide-react'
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
import { fetchAdminReports, type AdminReportsDto } from '../../../services/admin/adminApiService'

type Period = 7 | 30 | 90

const money = (value: number) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 2,
  }).format(value)

export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>(30)
  const [data, setData] = useState<AdminReportsDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    fetchAdminReports(period)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load reports.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [period, reloadTick])

  const breakdown = data?.breakdown ?? []

  function exportCsv() {
    const rows = [
      ['Period', 'Total volume (KES)', 'Transactions', 'Successful count', 'Successful volume (KES)'],
      ...breakdown.map((item) => [
        item.period,
        String(item.volume),
        String(item.transactions),
        String(item.successfulCount),
        String(item.successfulVolume),
      ]),
    ]
    const csv = rows.map((row) => row.map((v) => `"${v.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pesahop-report-${period}-days.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Platform payment volume, fees, and payout summaries.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              setReloadTick((t) => t + 1)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            type="button"
            disabled={breakdown.length === 0}
            onClick={exportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {([7, 30, 90] as Period[]).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setLoading(true)
              setPeriod(value)
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              period === value
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {value} days
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Successful volume</p>
            <TrendingUp size={19} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !data ? '—' : money(data?.successfulVolume ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {(data?.successfulTransactions ?? 0).toLocaleString('en-KE')} successful payments
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total attempted</p>
            <FileBarChart size={19} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !data ? '—' : money(data?.totalVolume ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {(data?.totalTransactions ?? 0).toLocaleString('en-KE')} transactions
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Fees collected</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !data ? '—' : money(data?.totalFeesCollected ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Payments and payouts</p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Withdrawals paid</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !data ? '—' : money(data?.totalWithdrawalsPaid ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Completed payouts</p>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">Payment volume trend</h2>
          <p className="text-sm text-slate-500">Successful collection volume over the last {period} days</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={breakdown} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="reportVolumeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" tickLine={false} axisLine={false} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => (value >= 1000 ? `${Math.round(Number(value) / 1000)}k` : String(value))}
                width={45}
              />
              <Tooltip formatter={(value) => money(Number(value))} />
              <Area
                type="monotone"
                dataKey="successfulVolume"
                name="Successful volume"
                stroke="#2563eb"
                fill="url(#reportVolumeFill)"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-900">Period breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Period</th>
                <th className="px-5 py-3 font-semibold">Attempted volume</th>
                <th className="px-5 py-3 font-semibold">Successful volume</th>
                <th className="px-5 py-3 font-semibold">Transactions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {breakdown.map((item) => (
                <tr key={item.period}>
                  <td className="px-5 py-3 font-medium text-slate-800">{item.period}</td>
                  <td className="px-5 py-3 tabular-nums text-slate-600">{money(item.volume)}</td>
                  <td className="px-5 py-3 tabular-nums font-semibold text-emerald-700">
                    {money(item.successfulVolume)}
                  </td>
                  <td className="px-5 py-3 tabular-nums text-slate-600">
                    {item.transactions.toLocaleString('en-KE')} ({item.successfulCount} paid)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
