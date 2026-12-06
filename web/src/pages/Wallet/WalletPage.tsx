import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Wallet,
  Clock3,
  TrendingUp,
  Search,
  Banknote,
  Smartphone,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

type WalletEntry = {
  id: string
  description: string
  reference: string
  date: string
  amount: number
  type: 'Credit' | 'Debit'
  status: 'Completed' | 'Pending' | 'Failed'
}

const walletEntries: WalletEntry[] = [
  { id: 'WLT-001', description: 'Payment collection', reference: 'TXN-00182', date: 'Today, 11:42 AM', amount: 2500, type: 'Credit', status: 'Completed' },
  { id: 'WLT-002', description: 'Payment collection', reference: 'TXN-00181', date: 'Today, 10:18 AM', amount: 1200, type: 'Credit', status: 'Completed' },
  { id: 'WLT-003', description: 'Withdrawal request', reference: 'WTH-00031', date: 'Today, 09:30 AM', amount: 5000, type: 'Debit', status: 'Pending' },
  { id: 'WLT-004', description: 'Payment collection', reference: 'TXN-00178', date: 'Yesterday', amount: 800, type: 'Credit', status: 'Failed' },
  { id: 'WLT-005', description: 'Payment collection', reference: 'TXN-00177', date: 'Yesterday', amount: 3200, type: 'Credit', status: 'Completed' },
]

const formatCurrency = (amount: number) =>
  `KES ${amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function WalletPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('M-Pesa')
  const [destination, setDestination] = useState('')
  const [message, setMessage] = useState('')

  const availableBalance = 86420

  const filteredEntries = useMemo(() => {
    return walletEntries.filter((entry) => {
      const matchesFilter = filter === 'All' || entry.type === filter
      const query = search.toLowerCase()
      const matchesSearch =
        entry.description.toLowerCase().includes(query) ||
        entry.reference.toLowerCase().includes(query) ||
        entry.id.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [filter, search])

  const handleWithdrawal = () => {
    const withdrawalAmount = Number(amount)

    if (!withdrawalAmount || withdrawalAmount <= 0) {
      setMessage('Enter a valid withdrawal amount.')
      return
    }

    if (withdrawalAmount > availableBalance) {
      setMessage('Insufficient available balance.')
      return
    }

    if (!destination.trim()) {
      setMessage(method === 'M-Pesa' ? 'Enter your M-Pesa phone number.' : 'Enter your bank account details.')
      return
    }

    setMessage('Demo request submitted. No real money has been transferred.')
    setAmount('')
    setDestination('')
  }

  const exportCSV = () => {
    const headers = ['Wallet ID', 'Description', 'Reference', 'Date', 'Type', 'Amount', 'Status']
    const rows = filteredEntries.map((entry) => [
      entry.id, entry.description, entry.reference, entry.date, entry.type, entry.amount, entry.status,
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'wallet-activity.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <SectionPage title="Wallet" description="Manage your available balance, withdraw funds and track wallet activity.">
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-7 text-white xl:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Wallet size={19} />
              Available balance
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">Demo account</span>
          </div>
          <p className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">{formatCurrency(availableBalance)}</p>
          <p className="mt-2 text-sm text-slate-400">Illustrative balance — not real funds.</p>
          <button
            onClick={() => document.getElementById('withdraw-funds')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-8 flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            <ArrowUpRight size={17} />
            Withdraw funds
          </button>
        </div>

        <div className="panel flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock3 size={17} />
              Pending settlement
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">KES 12,500.00</p>
            <p className="mt-2 text-xs text-slate-400">Illustrative amount awaiting settlement</p>
          </div>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-2/3 rounded-full bg-amber-400" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="panel">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total collected</p>
            <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600"><TrendingUp size={19} /></span>
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">KES 284,650</p>
          <p className="mt-2 text-xs text-slate-400">Illustrative lifetime total</p>
        </div>

        <div className="panel">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Withdrawals this month</p>
            <span className="rounded-xl bg-blue-50 p-2 text-blue-600"><ArrowUpRight size={19} /></span>
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">KES 42,000</p>
          <p className="mt-2 text-xs text-slate-400">Illustrative monthly total</p>
        </div>

        <div className="panel sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Wallet entries</p>
            <span className="rounded-xl bg-violet-50 p-2 text-violet-600"><Wallet size={19} /></span>
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{walletEntries.length}</p>
          <p className="mt-2 text-xs text-slate-400">Demo ledger entries</p>
        </div>
      </div>

      <div id="withdraw-funds" className="panel mt-6 scroll-mt-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Banknote size={22} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Withdraw funds</h3>
            <p className="mt-1 text-sm text-slate-500">Request a payout from your available wallet balance.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Withdrawal amount (KES)</label>
            <input
              type="number"
              min="1"
              max={availableBalance}
              value={amount}
              onChange={(event) => { setAmount(event.target.value); setMessage('') }}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />
            <p className="mt-2 text-xs text-slate-400">Maximum available: {formatCurrency(availableBalance)}</p>

            <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">Withdrawal method</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { setMethod('M-Pesa'); setDestination(''); setMessage('') }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${method === 'M-Pesa' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <Smartphone size={17} /> M-Pesa
              </button>
              <button
                type="button"
                onClick={() => { setMethod('Bank'); setDestination(''); setMessage('') }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${method === 'Bank' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <Banknote size={17} /> Bank
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {method === 'M-Pesa' ? 'M-Pesa phone number' : 'Bank account details'}
            </label>
            <input
              value={destination}
              onChange={(event) => { setDestination(event.target.value); setMessage('') }}
              placeholder={method === 'M-Pesa' ? 'e.g. 0712345678' : 'Bank name and account number'}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Withdrawal amount</span>
                <strong className="text-slate-900">{formatCurrency(Number(amount) || 0)}</strong>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-slate-500">Estimated fee</span>
                <strong className="text-slate-900">To be determined</strong>
              </div>
              <div className="mt-3 border-t border-slate-200 pt-3 flex justify-between text-sm">
                <span className="font-semibold text-slate-700">Payout destination</span>
                <strong className="text-slate-900">{method}</strong>
              </div>
            </div>

            <button
              onClick={handleWithdrawal}
              className="mt-5 w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Submit withdrawal request
            </button>

            {message && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p>
            )}
          </div>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Demo only. No withdrawal is sent and no wallet balance is deducted. Real payouts will require backend validation and provider integration.
        </p>
      </div>

      <div className="panel mt-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Wallet activity</h3>
            <p className="mt-1 text-sm text-slate-500">Review credits, debits and settlement activity.</p>
          </div>
          <button onClick={exportCSV} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search wallet activity..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500">
            <option value="All">All activity</option>
            <option value="Credit">Credits</option>
            <option value="Debit">Debits</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-4 font-semibold">Activity</th>
                <th className="pb-4 font-semibold">Reference</th>
                <th className="pb-4 font-semibold">Date</th>
                <th className="pb-4 font-semibold">Type</th>
                <th className="pb-4 text-right font-semibold">Amount</th>
                <th className="pb-4 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <span className={`rounded-xl p-2 ${entry.type === 'Credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                        {entry.type === 'Credit' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">{entry.description}</p>
                        <p className="mt-1 text-xs text-slate-400">{entry.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-slate-500">{entry.reference}</td>
                  <td className="py-4 text-slate-500">{entry.date}</td>
                  <td className="py-4">
                    <span className={entry.type === 'Credit' ? 'text-emerald-600' : 'text-blue-600'}>{entry.type}</span>
                  </td>
                  <td className={`py-4 text-right font-semibold ${entry.type === 'Credit' ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {entry.type === 'Credit' ? '+' : '-'}{formatCurrency(entry.amount)}
                  </td>
                  <td className="py-4 text-right">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${entry.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : entry.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                      {entry.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredEntries.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-sm text-slate-400">No wallet activity matches your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SectionPage>
  )
}
