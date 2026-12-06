import { ArrowDownLeft, ArrowUpRight, Banknote, Coins, CreditCard, Plus, Send, Wallet } from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { collectionData, transactions } from '../../data/dashboard'

const money = (amount: number) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard overview"
        description="Track your collections, balances and payment activity."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/payment-links" className="primary-button"><Plus size={16} /> Create payment link</Link>
            <Link to="/direct-requests" className="secondary-button"><Send size={16} /> Send STK Push</Link>
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total collected" value="KES 284,650" change="+12.8%" note="vs last month" icon={Banknote} />
        <StatCard title="Available balance" value="KES 86,420" change="Wallet balance" note="Ready for withdrawal" icon={Wallet} />
        <StatCard title="Pending collections" value="KES 12,500" change="8 payments" note="Awaiting confirmation" icon={CreditCard} positive={false} />
        <StatCard title="Service tokens" value="2,450" change="1 token = KES 1" note="Available credits" icon={Coins} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Collection analytics</h3>
              <p className="mt-1 text-xs text-slate-500">Your collection activity over the last 7 days</p>
            </div>
            <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="mt-6 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={collectionData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="collectionFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(value) => money(Number(value))} />
                <Area type="monotone" dataKey="amount" stroke="#059669" strokeWidth={2.5} fill="url(#collectionFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <h3 className="font-bold text-slate-900">Collection channels</h3>
          <p className="mt-1 text-xs text-slate-500">How customers are paying you</p>
          <div className="mt-7 space-y-6">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">M-Pesa</span><span className="text-slate-500">76%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100"><div className="h-2 w-[76%] rounded-full bg-emerald-500" /></div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">Debit / Credit card</span><span className="text-slate-500">24%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100"><div className="h-2 w-[24%] rounded-full bg-blue-500" /></div>
            </div>
          </div>
          <div className="mt-8 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Total successful payments</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">186</p>
            <p className="mt-1 text-xs text-emerald-600">Across both payment channels</p>
          </div>
        </div>
      </section>

      <section className="panel mt-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Recent transactions</h3>
            <p className="mt-1 text-xs text-slate-500">Your latest payment activity</p>
          </div>
          <Link to="/transactions" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Transaction ID</th>
                <th className="pb-3 font-medium">Method</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 text-right font-medium">Amount</th>
                <th className="pb-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4 text-sm font-semibold text-slate-800">{transaction.name}</td>
                  <td className="py-4 text-xs text-slate-500">{transaction.id}</td>
                  <td className="py-4 text-sm text-slate-600">{transaction.method}</td>
                  <td className="py-4 text-xs text-slate-500">{transaction.date}</td>
                  <td className="py-4 text-right text-sm font-semibold text-slate-800">{money(transaction.amount)}</td>
                  <td className="py-4 text-right">
                    <span className={`status-pill ${transaction.status === 'Successful' ? 'status-success' : transaction.status === 'Pending' ? 'status-pending' : 'status-failed'}`}>{transaction.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/payment-links" className="quick-action">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><ArrowDownLeft size={22} /></div>
          <div className="flex-1"><p className="font-semibold text-slate-900">Collect with a payment link</p><p className="mt-1 text-xs text-slate-500">Create and share a reusable payment link.</p></div>
          <ArrowUpRight size={18} className="text-slate-400" />
        </Link>
        <Link to="/direct-requests" className="quick-action">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700"><Send size={22} /></div>
          <div className="flex-1"><p className="font-semibold text-slate-900">Request an M-Pesa payment</p><p className="mt-1 text-xs text-slate-500">Send an STK Push to a customer's phone.</p></div>
          <ArrowUpRight size={18} className="text-slate-400" />
        </Link>
      </div>
    </>
  )
}
