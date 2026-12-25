import { useEffect, useState } from 'react'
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
  Gift,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'
import { ApiError } from '../../services/api'
import {
  fetchMerchantTokens,
  purchaseDemoTokens,
  simulateTokenRefund,
  simulateTokenUsage,
  type MerchantTokensResponse,
} from '../../services/tokens'

const formatNumber = (value: number) => value.toLocaleString('en-KE')

const formatCurrency = (value: number) =>
  `KES ${value.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const formatDateTime = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatEntryType(type: string) {
  if (type === 'WelcomeBonus') return 'Welcome Bonus'
  return type
}

function entryTypeBadgeClass(type: string) {
  switch (type) {
    case 'WelcomeBonus':
      return 'bg-violet-50 text-violet-700'
    case 'Purchase':
      return 'bg-emerald-50 text-emerald-700'
    case 'Refund':
      return 'bg-blue-50 text-blue-700'
    case 'Adjustment':
      return 'bg-amber-50 text-amber-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

export default function TokensPage() {
  const [response, setResponse] = useState<MerchantTokensResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [reloadTick, setReloadTick] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  useEffect(() => {
    let active = true

    fetchMerchantTokens({
      page,
      pageSize: 20,
      search,
      type: filter,
    })
      .then((data) => {
        if (!active) return
        setResponse(data)
        setLoadError('')
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoadError(
          error instanceof ApiError
            ? error.message
            : 'Unable to load your service token balance.',
        )
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, search, filter, reloadTick])

  const triggerReload = () => {
    setReloadTick((prev) => prev + 1)
  }

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleFilterChange = (nextFilter: string) => {
    setPage(1)
    setFilter(nextFilter)
  }

  const showError = (error: unknown, fallback: string) => {
    setMessageType('error')
    setMessage(error instanceof ApiError ? error.message : fallback)
  }

  const handlePurchaseTokens = async (amount: number) => {
    if (!Number.isInteger(amount) || amount < 1 || amount > 100_000) {
      setMessageType('error')
      setMessage('Enter a whole token amount between 1 and 100,000.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await purchaseDemoTokens(amount, crypto.randomUUID())
      setMessageType('success')
      setMessage(
        `${formatNumber(amount)} demo tokens added to your balance. No real payment was collected.`,
      )
      setCustomAmount('')
      setPage(1)
      triggerReload()
    } catch (error) {
      showError(error, 'Unable to purchase demo tokens.')
    } finally {
      setBusy(false)
    }
  }

  const handleSimulateUsage = async (description: string) => {
    setBusy(true)
    setMessage('')
    try {
      await simulateTokenUsage(description)
      setMessageType('success')
      setMessage('One demo token deducted successfully.')
      setPage(1)
      triggerReload()
    } catch (error) {
      showError(error, 'Unable to deduct a demo token.')
    } finally {
      setBusy(false)
    }
  }

  const handleSimulateRefund = async () => {
    setBusy(true)
    setMessage('')
    try {
      await simulateTokenRefund()
      setMessageType('success')
      setMessage('One demo token refunded to your balance.')
      setPage(1)
      triggerReload()
    } catch (error) {
      showError(error, 'Unable to refund a demo token.')
    } finally {
      setBusy(false)
    }
  }

  const account = response?.account
  const items = response?.items ?? []
  const totalPages = response?.totalPages ?? 0
  const totalCount = response?.totalCount ?? 0

  const balance = account?.balance ?? 0
  const totalAwarded = account?.totalAwarded ?? 0
  const totalPurchased = account?.totalPurchased ?? 0
  const totalConsumed = account?.totalConsumed ?? 0
  const totalRefunded = account?.totalRefunded ?? 0
  const pricePerToken = account?.pricePerTokenKes ?? 1
  const lowBalanceThreshold = account?.lowBalanceThreshold ?? 100
  const totalCredits = totalAwarded + totalPurchased + totalRefunded
  const lowBalance = !loading && account !== undefined && balance < lowBalanceThreshold

  const exportCSV = () => {
    const headers = [
      'ID',
      'Description',
      'Reference',
      'Date',
      'Type',
      'Tokens',
      'Balance After',
      'Status',
    ]
    const rows = items.map((item) => [
      item.id,
      item.description,
      item.reference,
      item.createdAt,
      formatEntryType(item.type),
      item.amount,
      item.balanceAfter,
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

  return (
    <SectionPage
      title="Service Tokens"
      description="Track your prepaid credits, welcome bonus, purchases, and ledger activity."
    >
      {loadError && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-start gap-2">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            onClick={() => {
              setLoading(true)
              triggerReload()
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      {lowBalance && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={20} className="mt-0.5 text-amber-600" />
          <div>
            <p className="font-semibold text-amber-800">Low token balance</p>
            <p className="mt-1 text-sm text-amber-700">
              Your balance is below {formatNumber(lowBalanceThreshold)} tokens. Consider purchasing more credits.
            </p>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`mb-6 flex items-start justify-between gap-3 rounded-xl p-4 text-sm ${
            messageType === 'success'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-red-50 text-red-700'
          }`}
        >
          <div className="flex items-start gap-2">
            {messageType === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            ) : (
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            )}
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-7 text-white lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Coins size={20} />
              Available token balance
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
              <Gift size={13} />
              {totalAwarded > 0
                ? `${formatNumber(totalAwarded)} free welcome tokens awarded`
                : 'Ledger-backed account'}
            </span>
          </div>

          <p className="mt-6 text-4xl font-bold tracking-tight">
            {loading && !account ? '—' : formatNumber(balance)}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Equivalent value: {formatCurrency(balance * pricePerToken)}
          </p>

          <button
            onClick={() =>
              document
                .getElementById('buy-tokens')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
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
            {loading && !account ? '—' : formatNumber(totalConsumed)}
          </p>
          <p className="mt-2 text-sm text-slate-500">Total consumed tokens</p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{
                width: `${Math.min(100, totalCredits > 0 ? (totalConsumed / totalCredits) * 100 : 0)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {formatNumber(totalCredits)} total credited ({formatNumber(totalAwarded)} bonus,{' '}
            {formatNumber(totalPurchased)} purchased, {formatNumber(totalRefunded)} refunded)
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel">
          <p className="text-sm text-slate-500">Available tokens</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading && !account ? '—' : formatNumber(balance)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Welcome bonus awarded</p>
          <p className="mt-3 text-2xl font-bold text-violet-700">
            {loading && !account ? '—' : formatNumber(totalAwarded)}
          </p>
          <p className="mt-1 text-xs text-slate-400">One-time registration reward</p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total purchased</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading && !account ? '—' : formatNumber(totalPurchased)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total consumed</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading && !account ? '—' : formatNumber(totalConsumed)}
          </p>
        </div>
      </div>

      <div id="buy-tokens" className="panel mt-6 scroll-mt-6">
        <div>
          <h3 className="font-bold text-slate-900">Buy tokens</h3>
          <p className="mt-1 text-sm text-slate-500">
            Select a package or enter a custom amount. Demo purchases are recorded in your ledger in Development.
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
                {formatCurrency(amount * pricePerToken)}
              </p>
              <button
                disabled={busy}
                onClick={() => void handlePurchaseTokens(amount)}
                className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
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
                max="100000"
                step="1"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                placeholder="Enter number of tokens"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
              <p className="mt-2 text-xs text-slate-500">
                Price: {formatCurrency((Number(customAmount) || 0) * pricePerToken)}
              </p>
            </div>
            <button
              disabled={busy}
              onClick={() => void handlePurchaseTokens(Number(customAmount))}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Purchase custom amount
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Demo purchases only (Development environment). No M-Pesa or card payment is collected.
        </p>
      </div>

      <div className="panel mt-6">
        <h3 className="font-bold text-slate-900">How token usage works</h3>
        <p className="mt-1 text-sm text-slate-500">
          New merchant accounts receive 2 free welcome tokens upon first registration. Tokens are consumed when you initiate a billable collection action.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 p-5">
            <Link2 size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">Payment link creation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per new payment link.</p>
            <button
              disabled={busy}
              onClick={() => void handleSimulateUsage('Payment link creation')}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
            >
              Simulate usage
            </button>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <Zap size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">STK Push initiation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per STK Push initiation.</p>
            <button
              disabled={busy}
              onClick={() => void handleSimulateUsage('STK Push initiation')}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
            >
              Simulate usage
            </button>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <RotateCcw size={22} className="text-blue-600" />
            <p className="mt-3 font-semibold text-slate-900">Rejected initiation</p>
            <p className="mt-1 text-sm text-slate-500">Eligible rejected requests return 1 token.</p>
            <button
              disabled={busy}
              onClick={() => void handleSimulateRefund()}
              className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800 disabled:opacity-50"
            >
              Simulate refund
            </button>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          The 2-token registration welcome bonus is awarded once per merchant account and protected against duplicate awards across logins, token refreshes, and password changes.
        </div>
      </div>

      <div className="panel mt-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Token transaction history</h3>
            <p className="mt-1 text-sm text-slate-500">
              Track welcome bonuses, purchases, usage, refunds, and admin adjustments.
            </p>
          </div>
          <button
            onClick={exportCSV}
            disabled={items.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <form onSubmit={handleSearchSubmit} className="relative flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search reference or description..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Search
            </button>
          </form>

          <select
            value={filter}
            onChange={(event) => handleFilterChange(event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All types</option>
            <option value="WelcomeBonus">Welcome Bonus</option>
            <option value="Purchase">Purchases</option>
            <option value="Usage">Usage</option>
            <option value="Refund">Refunds</option>
            <option value="Adjustment">Adjustments</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-4 font-semibold">Description</th>
                <th className="pb-4 font-semibold">Reference</th>
                <th className="pb-4 font-semibold">Date</th>
                <th className="pb-4 font-semibold">Type</th>
                <th className="pb-4 text-right font-semibold">Tokens</th>
                <th className="pb-4 text-right font-semibold">Balance After</th>
                <th className="pb-4 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4">
                    <p className="font-semibold text-slate-800">{item.description}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.id}</p>
                  </td>
                  <td className="py-4 font-mono text-xs text-slate-600">{item.reference}</td>
                  <td className="py-4 text-slate-500">{formatDateTime(item.createdAt)}</td>
                  <td className="py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${entryTypeBadgeClass(item.type)}`}
                    >
                      {formatEntryType(item.type)}
                    </span>
                  </td>
                  <td
                    className={`py-4 text-right font-semibold tabular-nums ${
                      item.amount < 0 ? 'text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    {item.amount > 0 ? '+' : ''}
                    {formatNumber(item.amount)}
                  </td>
                  <td className="py-4 text-right font-medium tabular-nums text-slate-700">
                    {formatNumber(item.balanceAfter)}
                  </td>
                  <td className="py-4 text-right">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    No token ledger entries found.
                  </td>
                </tr>
              )}
              {loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    Loading token history...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {items.length} of {formatNumber(totalCount)} entries
            {totalPages > 0 ? ` · Page ${page} of ${totalPages}` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Prev
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </SectionPage>
  )
}
