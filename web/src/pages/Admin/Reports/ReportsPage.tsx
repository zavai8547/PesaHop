import { useMemo, useState } from 'react'
import { Download, FileBarChart, TrendingUp } from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

type Period = '7' | '30' | '90'

const reportData = {
  '7': [
    { day: 'Mon', volume: 82000, transactions: 42 },
    { day: 'Tue', volume: 104000, transactions: 51 },
    { day: 'Wed', volume: 76000, transactions: 38 },
    { day: 'Thu', volume: 132000, transactions: 64 },
    { day: 'Fri', volume: 118000, transactions: 59 },
    { day: 'Sat', volume: 156000, transactions: 77 },
    { day: 'Sun', volume: 97000, transactions: 48 },
  ],
  '30': [
    { day: 'Week 1', volume: 420000, transactions: 210 },
    { day: 'Week 2', volume: 510000, transactions: 256 },
    { day: 'Week 3', volume: 465000, transactions: 231 },
    { day: 'Week 4', volume: 620000, transactions: 309 },
  ],
  '90': [
    { day: 'Month 1', volume: 1450000, transactions: 710 },
    { day: 'Month 2', volume: 1680000, transactions: 842 },
    { day: 'Month 3', volume: 1920000, transactions: 960 },
  ],
}

const money = (value: number) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(value)

export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>('30')
  const data = reportData[period]
  const totals = useMemo(() => ({
    volume: data.reduce((sum, item) => sum + item.volume, 0),
    transactions: data.reduce((sum, item) => sum + item.transactions, 0),
  }), [data])

  function exportCsv() {
    const rows = [
      ['Period', 'Payment volume (KES)', 'Transactions'],
      ...data.map(item => [item.day, String(item.volume), String(item.transactions)]),
    ]
    const csv = rows.map(row => row.map(value => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pesahop-demo-report-${period}-days.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">DEMO REPORT</div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Illustrative platform activity and payment volume.</p>
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        All figures on this page are sample data for interface testing. They are not actual collections, revenue,
        settlements, provider fees, or reconciled financial records.
      </div>

      <div className="flex flex-wrap gap-2">
        {(['7', '30', '90'] as Period[]).map(value => (
          <button key={value} type="button" onClick={() => setPeriod(value)} className={`rounded-lg px-4 py-2 text-sm font-medium ${period === value ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {value} days
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Sample payment volume</p>
            <TrendingUp size={19} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{money(totals.volume)}</p>
          <p className="mt-1 text-xs text-slate-500">Across selected sample period</p>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Sample transactions</p>
            <FileBarChart size={19} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totals.transactions.toLocaleString('en-KE')}</p>
          <p className="mt-1 text-xs text-slate-500">Successful and attempted activity is not separated in this demo</p>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">Payment volume trend</h2>
          <p className="text-sm text-slate-500">Illustrative KSh volume by period</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="reportVolumeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={value => `${Math.round(Number(value) / 1000)}k`} width={45} />
              <Tooltip formatter={value => money(Number(value))} />
              <Area type="monotone" dataKey="volume" name="Payment volume" stroke="#2563eb" fill="url(#reportVolumeFill)" strokeWidth={2.5} />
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
                <th className="px-5 py-3 font-semibold">Payment volume</th>
                <th className="px-5 py-3 font-semibold">Transactions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map(item => (
                <tr key={item.day}>
                  <td className="px-5 py-3 font-medium text-slate-800">{item.day}</td>
                  <td className="px-5 py-3 text-slate-600">{money(item.volume)}</td>
                  <td className="px-5 py-3 text-slate-600">{item.transactions.toLocaleString('en-KE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
