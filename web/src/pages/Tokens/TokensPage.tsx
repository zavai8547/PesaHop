import { useMemo, useState } from 'react'
import {
  Coins,
  ShoppingCart,
  TrendingUp,
  Zap,
  Link2,
  RotateCcw,
  Search,
  Download,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

type TokenActivity = {
  id: string
  description: string
  reference: string
  date: string
  amount: number
  type: 'Purchase' | 'Usage' | 'Refund'
  status: 'Completed' | 'Pending' | 'Failed'
}

const STORAGE_KEY = 'pesahop-token-data'

const initialActivities: TokenActivity[] = [
  {
    id: 'TOK-001',
    description: 'Token package purchase',
    reference: 'PUR-001',
    date: 'Today, 10:30 AM',
    amount: 1000,
    type: 'Purchase',
    status: 'Completed',
  },
  {
    id: 'TOK-002',
    description: 'Payment link creation',
    reference: 'LNK-00182',
    date: 'Today, 09:45 AM',
    amount: 1,
    type: 'Usage',
    status: 'Completed',
  },
  {
    id: 'TOK-003',
    description: 'STK Push initiation',
    reference: 'STK-00181',
    date: 'Yesterday',
    amount: 1,
    type: 'Usage',
    status: 'Completed',
  },
  {
    id: 'TOK-004',
    description: 'Failed STK Push refund',
    reference: 'STK-00180',
    date: 'Yesterday',
    amount: 1,
    type: 'Refund',
    status: 'Completed',
  },
]

type TokenData = {
  balance: number
  purchased: number
  consumed: number
  activities: TokenActivity[]
}

const initialData: TokenData = {
  balance: 2450,
  purchased: 5000,
  consumed: 2550,
  activities: initialActivities,
}

function loadTokenData(): TokenData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialData

    const parsed = JSON.parse(saved) as TokenData

    if (
      typeof parsed.balance !== 'number' ||
      typeof parsed.purchased !== 'number' ||
      typeof parsed.consumed !== 'number' ||
      !Array.isArray(parsed.activities)
    ) {
      return initialData
    }

    return parsed
  } catch {
    return initialData
  }
}

const formatNumber = (value: number) =>
  value.toLocaleString('en-KE')

const formatCurrency = (value: number) =>
  `KES ${value.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

export default function TokensPage() {
  const [data, setData] = useState<TokenData>(() => loadTokenData())
  const [customAmount, setCustomAmount] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  const saveData = (next: TokenData) => {
    setData(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const purchaseTokens = (amount: number) => {
    if (!Number.isInteger(amount) || amount < 1) {
      setMessageType('error')
      setMessage('Enter a valid token purchase amount.')
      return
    }

    const activity: TokenActivity = {
      id: `TOK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      description: `Purchase of ${formatNumber(amount)} tokens`,
      reference: `PUR-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      date: new Date().toLocaleString(),
      amount,
      type: 'Purchase',
      status: 'Pending',
    }

    saveData({
      ...data,
      balance: data.balance + amount,
      purchased: data.purchased + amount,
      activities: [activity, ...data.activities],
    })

    setMessageType('success')
    setMessage(
      `${formatNumber(amount)} demo tokens added to your balance. No real payment was collected.`,
    )
    setCustomAmount('')
  }

  const simulateUsage = (description: string) => {
    if (data.balance < 1) {
      setMessageType('error')
      setMessage('Insufficient tokens. Purchase more tokens to continue.')
      return
    }

    const activity: TokenActivity = {
      id: `TOK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      description,
      reference: `USE-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString(),
      amount: 1,
      type: 'Usage',
      status: 'Completed',
    }

    saveData({
      ...data,
      balance: data.balance - 1,
      consumed: data.consumed + 1,
      activities: [activity, ...data.activities],
    })

    setMessageType('success')
    setMessage('One demo token deducted successfully.')
  }

  const simulateRefund = () => {
    const activity: TokenActivity = {
      id: `TOK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      description: 'Refund for rejected initiation',
      reference: `REF-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString(),
      amount: 1,
      type: 'Refund',
      status: 'Completed',
    }

    saveData({
      ...data,
      balance: data.balance + 1,
      consumed: Math.max(0, data.consumed - 1),
      activities: [activity, ...data.activities],
    })

    setMessageType('success')
    setMessage('One demo token refunded to your balance.')
  }

  const filteredActivities = useMemo(() => {
    return data.activities.filter((activity) => {
      const matchesFilter = filter === 'All' || activity.type === filter
      const query = search.toLowerCase()

      const matchesSearch =
        activity.description.toLowerCase().includes(query) ||
        activity.reference.toLowerCase().includes(query) ||
        activity.id.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [data.activities, filter, search])

  const exportCSV = () => {
    const headers = ['ID', 'Description', 'Reference', 'Date', 'Type', 'Tokens', 'Status']
    const rows = filteredActivities.map((item) => [
      item.id,
      item.description,
      item.reference,
      item.date,
      item.type,
      item.amount,
      item.status,
    ])

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'pesahop-token-history.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const lowBalance = data.balance < 100

  return (
    <SectionPage
      title="Service Tokens"
      description="Purchase prepaid credits and monitor how your tokens are used."
    >
      {lowBalance && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={20} className="mt-0.5 text-amber-600" />
          <div>
            <p className="font-semibold text-amber-800">Low token balance</p>
            <p className="mt-1 text-sm text-amber-700">
              Your balance is below 100 tokens. Consider purchasing more credits.
            </p>
          </div>
        </div>
      )}

      {message && (
        <div className={`mb-6 flex items-start justify-between gap-3 rounded-xl p-4 text-sm ${
          messageType === 'success'
            ? 'bg-emerald-50 text-emerald-800'
            : 'bg-red-50 text-red-700'
        }`}>
          <div className="flex items-start gap-2">
            {messageType === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5" />
            ) : (
              <AlertTriangle size={18} className="mt-0.5" />
            )}
            {message}
          </div>
          <button onClick={() => setMessage('')} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-7 text-white lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Coins size={20} />
              Available token balance
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
              Demo account
            </span>
          </div>

          <p className="mt-6 text-4xl font-bold tracking-tight">
            {formatNumber(data.balance)}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Equivalent value: {formatCurrency(data.balance)}
          </p>

          <button
            onClick={() => document.getElementById('buy-tokens')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-7 flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
          >
            <ShoppingCart size={17} />
            Buy tokens
          </button>
        </div>

        <div className="panel">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <TrendingUp size={18} />
            Token consumption
          </div>
          <p className="mt-5 text-3xl font-bold text-slate-900">
            {formatNumber(data.consumed)}
          </p>
          <p className="mt-2 text-sm text-slate-500">Total consumed tokens</p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{
                width: `${Math.min(100, data.purchased > 0 ? (data.consumed / data.purchased) * 100 : 0)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {formatNumber(data.purchased)} tokens purchased
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <div className="panel">
          <p className="text-sm text-slate-500">Available tokens</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatNumber(data.balance)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total purchased</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatNumber(data.purchased)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total consumed</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatNumber(data.consumed)}
          </p>
        </div>
      </div>

      <div id="buy-tokens" className="panel mt-6 scroll-mt-6">
        <div>
          <h3 className="font-bold text-slate-900">Buy tokens</h3>
          <p className="mt-1 text-sm text-slate-500">
            Select a package or enter a custom amount.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[100, 500, 1000, 5000].map((amount) => (
            <div
              key={amount}
              className="rounded-xl border border-slate-200 p-5 transition hover:border-emerald-400 hover:bg-emerald-50/30"
            >
              <div className="text-sm text-slate-500">Token package</div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {formatNumber(amount)}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {formatCurrency(amount)}
              </p>
              <button
                onClick={() => purchaseTokens(amount)}
                className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Select package
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl bg-slate-50 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Custom token amount
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                placeholder="Enter number of tokens"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
              <p className="mt-2 text-xs text-slate-500">
                Price: {formatCurrency(Number(customAmount) || 0)}
              </p>
            </div>
            <button
              onClick={() => purchaseTokens(Number(customAmount))}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Purchase custom amount
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Demo purchases only. No M-Pesa or card payment is collected.
        </p>
      </div>

      <div className="panel mt-6">
        <h3 className="font-bold text-slate-900">How token usage works</h3>
        <p className="mt-1 text-sm text-slate-500">
          Tokens are consumed when you initiate a billable collection action.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 p-5">
            <Link2 size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">Payment link creation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per new payment link.</p>
            <button
              onClick={() => simulateUsage('Payment link creation')}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Simulate usage
            </button>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <Zap size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">STK Push initiation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per STK Push initiation.</p>
            <button
              onClick={() => simulateUsage('STK Push initiation')}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Simulate usage
            </button>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <RotateCcw size={22} className="text-blue-600" />
            <p className="mt-3 font-semibold text-slate-900">Rejected initiation</p>
            <p className="mt-1 text-sm text-slate-500">Eligible rejected requests return 1 token.</p>
            <button
              onClick={simulateRefund}
              className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Simulate refund
            </button>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          Opening or sharing a payment link and repeat payments are free. A timeout must be reconciled before a token is refunded.
        </div>
      </div>

      <div className="panel mt-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Token transaction history</h3>
            <p className="mt-1 text-sm text-slate-500">
              Track purchases, usage and refunds.
            </p>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search token history..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All transactions</option>
            <option value="Purchase">Purchases</option>
            <option value="Usage">Usage</option>
            <option value="Refund">Refunds</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-4 font-semibold">Description</th>
                <th className="pb-4 font-semibold">Reference</th>
                <th className="pb-4 font-semibold">Date</th>
                <th className="pb-4 font-semibold">Type</th>
                <th className="pb-4 text-right font-semibold">Tokens</th>
                <th className="pb-4 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4">
                    <p className="font-semibold text-slate-800">{item.description}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.id}</p>
                  </td>
                  <td className="py-4 text-slate-500">{item.reference}</td>
                  <td className="py-4 text-slate-500">{item.date}</td>
                  <td className="py-4">
                    <span className={
                      item.type === 'Purchase'
                        ? 'text-emerald-600'
                        : item.type === 'Refund'
                          ? 'text-blue-600'
                          : 'text-slate-600'
                    }>
                      {item.type}
                    </span>
                  </td>
                  <td className={`py-4 text-right font-semibold ${
                    item.type === 'Usage' ? 'text-red-600' : 'text-emerald-600'
                  }`}>
                    {item.type === 'Usage' ? '-' : '+'}{formatNumber(item.amount)}
                  </td>
                  <td className="py-4 text-right">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredActivities.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    No token transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SectionPage>
  )
}

