import { useEffect, useState } from 'react'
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
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'
import { ApiError } from '../../services/api'
import {
  createWithdrawal,
  demoCreditWallet,
  fetchMerchantWallet,
  fetchWithdrawalQuote,
  type MerchantWalletResponse,
  type WithdrawalFeeQuoteDto,
  type WithdrawalMethod,
} from '../../services/wallet'

const formatCurrency = (amount: number) =>
  `KES ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const formatDateTime = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function WalletPage() {
  const [data, setData] = useState<MerchantWalletResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [directionFilter, setDirectionFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<WithdrawalMethod>('M-Pesa')
  const [accountName, setAccountName] = useState('')
  const [destination, setDestination] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const [quote, setQuote] = useState<WithdrawalFeeQuoteDto | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [crediting, setCrediting] = useState(false)
  const [demoCreditAmount, setDemoCreditAmount] = useState('5000')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  useEffect(() => {
    let active = true
    fetchMerchantWallet({
      page,
      pageSize: 20,
      search,
      direction: directionFilter,
      type: typeFilter,
    })
      .then((res) => {
        if (!active) return
        setData(res)
        setLoadError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(err instanceof ApiError ? err.message : 'Unable to load wallet balance.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, search, directionFilter, typeFilter, reloadTick])

  useEffect(() => {
    const parsed = Number(amount)
    if (!Number.isFinite(parsed) || parsed < 100 || parsed > 500_000) {
      return
    }

    let active = true
    const timer = window.setTimeout(() => {
      fetchWithdrawalQuote(parsed, method)
        .then((q) => {
          if (active) setQuote(q)
        })
        .catch(() => {
          if (active) setQuote(null)
        })
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [amount, method])

  const wallet = data?.wallet
  const entries = data?.items ?? []
  const availableBalance = wallet?.availableBalance ?? 0
  const pendingBalance = wallet?.pendingBalance ?? 0
  const totalCredited = wallet?.totalCredited ?? 0
  const withdrawalsThisMonth = wallet?.withdrawalsThisMonth ?? 0
  const walletStatus = wallet?.status ?? 'Active'
  const isRestricted = walletStatus !== 'Active'

  const parsedAmount = Number(amount)
  const activeQuote =
    quote && quote.amount === parsedAmount && quote.method === method ? quote : null

  const refresh = () => setReloadTick((t) => t + 1)

  const handleWithdrawal = async (event: React.FormEvent) => {
    event.preventDefault()
    setMessage('')

    if (!Number.isFinite(parsedAmount) || parsedAmount < 100 || parsedAmount > 500_000) {
      setMessageType('error')
      setMessage('Enter a withdrawal amount between KES 100.00 and KES 500,000.00.')
      return
    }

    if (parsedAmount > availableBalance) {
      setMessageType('error')
      setMessage('Insufficient available balance.')
      return
    }

    if (accountName.trim().length < 2) {
      setMessageType('error')
      setMessage('Enter the account holder name.')
      return
    }

    if (!destination.trim()) {
      setMessageType('error')
      setMessage(
        method === 'M-Pesa'
          ? 'Enter your M-Pesa phone number.'
          : 'Enter your bank account details.',
      )
      return
    }

    setSubmitting(true)
    try {
      const created = await createWithdrawal({
        amount: parsedAmount,
        method,
        accountName: accountName.trim(),
        destination: destination.trim(),
        idempotencyKey,
      })
      setMessageType('success')
      setMessage(
        `Withdrawal ${created.reference} submitted (${formatCurrency(created.amount)} held in pending balance; net payout ${formatCurrency(created.netAmount)}).`,
      )
      setAmount('')
      setAccountName('')
      setDestination('')
      setQuote(null)
      setIdempotencyKey(crypto.randomUUID())
      setPage(1)
      refresh()
    } catch (err) {
      setMessageType('error')
      setMessage(err instanceof ApiError ? err.message : 'Unable to submit withdrawal request.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoCredit = async () => {
    const val = Number(demoCreditAmount)
    if (!Number.isFinite(val) || val < 1 || val > 100_000) {
      setMessageType('error')
      setMessage('Demo credit amount must be between KES 1 and KES 100,000.')
      return
    }
    setCrediting(true)
    setMessage('')
    try {
      await demoCreditWallet(val, 'Development test credit', crypto.randomUUID())
      setMessageType('success')
      setMessage(`Added ${formatCurrency(val)} test funds to your ledger-backed wallet.`)
      setPage(1)
      refresh()
    } catch (err) {
      setMessageType('error')
      setMessage(err instanceof ApiError ? err.message : 'Demo credit unavailable.')
    } finally {
      setCrediting(false)
    }
  }

  const exportCSV = () => {
    const headers = [
      'Entry ID',
      'Reference',
      'Description',
      'Date',
      'Type',
      'Direction',
      'Amount',
      'Available Delta',
      'Pending Delta',
      'Available After',
      'Pending After',
      'Status',
    ]
    const rows = entries.map((e) => [
      e.id,
      e.reference,
      e.description,
      e.createdAt,
      e.type,
      e.direction,
      e.amount,
      e.availableDelta,
      e.pendingDelta,
      e.availableAfter,
      e.pendingAfter,
      e.status,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pesahop-wallet-ledger.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <SectionPage
      title="Wallet"
      description="Ledger-backed balances, atomic withdrawal holds, and immutable transaction history."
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
              refresh()
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      {isRestricted && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Wallet {walletStatus}</p>
            <p className="mt-0.5">
              Your wallet is currently {walletStatus.toLowerCase()}. New withdrawals are blocked until support restores access.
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

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-7 text-white xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Wallet size={19} />
              Available balance
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                walletStatus === 'Active'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'bg-red-500/20 text-red-200'
              }`}
            >
              {walletStatus} · {wallet?.currency ?? 'KES'}
            </span>
          </div>
          <p className="mt-6 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
            {loading && !wallet ? '—' : formatCurrency(availableBalance)}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Protected by atomic ledger holds and row-level database locks.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() =>
                document.getElementById('withdraw-funds')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              <ArrowUpRight size={17} />
              Withdraw funds
            </button>
            <div className="flex items-center gap-2 rounded-xl bg-white/10 p-1.5 pl-3">
              <input
                type="number"
                min="1"
                max="100000"
                step="0.01"
                value={demoCreditAmount}
                onChange={(e) => setDemoCreditAmount(e.target.value)}
                className="w-24 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
                placeholder="Amount"
              />
              <button
                type="button"
                disabled={crediting || isRestricted}
                onClick={() => void handleDemoCredit()}
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50"
              >
                {crediting ? 'Crediting...' : '+ Dev credit'}
              </button>
            </div>
          </div>
        </div>

        <div className="panel flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock3 size={17} />
              Held / pending withdrawals
            </div>
            <p className="mt-4 text-2xl font-bold tabular-nums text-slate-900">
              {loading && !wallet ? '—' : formatCurrency(pendingBalance)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Funds reserved for in-flight withdrawal requests until paid or released.
            </p>
          </div>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-400"
              style={{
                width: `${
                  availableBalance + pendingBalance > 0
                    ? Math.min(100, (pendingBalance / (availableBalance + pendingBalance)) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="panel">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total credited</p>
            <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <TrendingUp size={19} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !wallet ? '—' : formatCurrency(totalCredited)}
          </p>
          <p className="mt-2 text-xs text-slate-400">Settled collections & credits</p>
        </div>

        <div className="panel">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Withdrawals this month</p>
            <span className="rounded-xl bg-blue-50 p-2 text-blue-600">
              <ArrowUpRight size={19} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !wallet ? '—' : formatCurrency(withdrawalsThisMonth)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Total fees paid: {formatCurrency(wallet?.totalFeesPaid ?? 0)}
          </p>
        </div>

        <div className="panel sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Ledger entries</p>
            <span className="rounded-xl bg-violet-50 p-2 text-violet-600">
              <Wallet size={19} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tabular-nums text-slate-900">
            {(data?.totalCount ?? 0).toLocaleString('en-KE')}
          </p>
          <p className="mt-2 text-xs text-slate-400">Append-only audit trail</p>
        </div>
      </div>

      <form id="withdraw-funds" onSubmit={(e) => void handleWithdrawal(e)} className="panel mt-6 scroll-mt-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Banknote size={22} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Withdraw funds</h3>
            <p className="mt-1 text-sm text-slate-500">
              Requested funds are immediately reserved in pending balance to prevent double-spending.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Withdrawal amount (KES)
              </label>
              <input
                type="number"
                min="100"
                max="500000"
                step="0.01"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setIdempotencyKey(crypto.randomUUID())
                  setMessage('')
                }}
                placeholder="Min 100.00"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
              <p className="mt-2 text-xs text-slate-400">
                Available: {formatCurrency(availableBalance)} · Max single: KES 500,000.00
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Withdrawal method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMethod('M-Pesa')
                    setDestination('')
                    setIdempotencyKey(crypto.randomUUID())
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
                    method === 'M-Pesa'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone size={17} /> M-Pesa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMethod('Bank')
                    setDestination('')
                    setIdempotencyKey(crypto.randomUUID())
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
                    method === 'Bank'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Banknote size={17} /> Bank
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Account holder name
              </label>
              <input
                value={accountName}
                onChange={(event) => {
                  setAccountName(event.target.value)
                  setIdempotencyKey(crypto.randomUUID())
                }}
                placeholder="Full name or business name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {method === 'M-Pesa' ? 'M-Pesa phone number' : 'Bank account details'}
              </label>
              <input
                value={destination}
                onChange={(event) => {
                  setDestination(event.target.value)
                  setIdempotencyKey(crypto.randomUUID())
                }}
                placeholder={method === 'M-Pesa' ? 'e.g. 0712345678' : 'Bank name and account number'}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Gross amount</span>
                <strong className="tabular-nums text-slate-900">
                  {formatCurrency(Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0)}
                </strong>
              </div>
              <div className="mt-2.5 flex justify-between">
                <span className="text-slate-500">Processing fee (server quote)</span>
                <strong className="tabular-nums text-slate-900">
                  {activeQuote ? formatCurrency(activeQuote.fee) : '—'}
                </strong>
              </div>
              <div className="mt-2.5 flex justify-between border-t border-slate-200 pt-2.5">
                <span className="font-semibold text-slate-700">Net payout</span>
                <strong className="tabular-nums text-emerald-700">
                  {activeQuote ? formatCurrency(activeQuote.netAmount) : '—'}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isRestricted}
              className="w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting hold...' : 'Submit withdrawal request'}
            </button>
          </div>
        </div>
      </form>

      <div className="panel mt-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Wallet ledger</h3>
            <p className="mt-1 text-sm text-slate-500">
              Immutable record of credits, holds, releases, debits, and admin adjustments.
            </p>
          </div>
          <button
            onClick={exportCSV}
            disabled={entries.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setPage(1)
              setSearch(searchInput.trim())
            }}
            className="flex flex-1 gap-2"
          >
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
            value={directionFilter}
            onChange={(event) => {
              setPage(1)
              setDirectionFilter(event.target.value)
            }}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All directions</option>
            <option value="Credit">Credits</option>
            <option value="Debit">Debits</option>
          </select>

          <select
            value={typeFilter}
            onChange={(event) => {
              setPage(1)
              setTypeFilter(event.target.value)
            }}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All types</option>
            <option value="Credit">Credit</option>
            <option value="Hold">Hold</option>
            <option value="Release">Release</option>
            <option value="Debit">Debit</option>
            <option value="Adjustment">Adjustment</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-4 font-semibold">Activity</th>
                <th className="pb-4 font-semibold">Reference</th>
                <th className="pb-4 font-semibold">Date</th>
                <th className="pb-4 font-semibold">Type</th>
                <th className="pb-4 text-right font-semibold">Amount</th>
                <th className="pb-4 text-right font-semibold">Available After</th>
                <th className="pb-4 text-right font-semibold">Pending After</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-xl p-2 ${
                          entry.direction === 'Credit'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-blue-50 text-blue-600'
                        }`}
                      >
                        {entry.direction === 'Credit' ? (
                          <ArrowDownLeft size={17} />
                        ) : (
                          <ArrowUpRight size={17} />
                        )}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">{entry.description}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{entry.sourceType}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 font-mono text-xs text-slate-600">{entry.reference}</td>
                  <td className="py-4 text-slate-500">{formatDateTime(entry.createdAt)}</td>
                  <td className="py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {entry.type}
                    </span>
                  </td>
                  <td
                    className={`py-4 text-right font-semibold tabular-nums ${
                      entry.direction === 'Credit' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {entry.direction === 'Credit' ? '+' : '-'}
                    {formatCurrency(entry.amount)}
                  </td>
                  <td className="py-4 text-right tabular-nums text-slate-700">
                    {formatCurrency(entry.availableAfter)}
                  </td>
                  <td className="py-4 text-right tabular-nums text-slate-500">
                    {formatCurrency(entry.pendingAfter)}
                  </td>
                </tr>
              ))}
              {!loading && entries.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    No wallet ledger entries found.
                  </td>
                </tr>
              )}
              {loading && entries.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    Loading wallet ledger...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {entries.length} of {(data?.totalCount ?? 0).toLocaleString('en-KE')} entries
            {data && data.totalPages > 0 ? ` · Page ${data.page} of ${data.totalPages}` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              disabled={page >= (data?.totalPages ?? 0) || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </SectionPage>
  )
}
