import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
  Smartphone,
  Wallet,
  Loader2,
  X,
  XCircle,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'
import { ApiError } from '../../services/api'
import {
  fetchMerchantTokens,
  fetchTokenPurchaseStatus,
  purchaseTokensWithMpesa,
  purchaseTokensWithWallet,
  type MerchantTokensResponse,
  type PurchaseTokensMpesaResponse,
  type TokenPurchaseStatusResponse,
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
  return type === 'WelcomeBonus' ? 'Welcome Bonus' : type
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
  const [buying, setBuying] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  const [buyModalAmount, setBuyModalAmount] = useState<number | null>(null)
  const [payMethod, setPayMethod] = useState<'mpesa' | 'wallet'>('mpesa')
  const [mpesaPhone, setMpesaPhone] = useState('')
  const [buyError, setBuyError] = useState('')
  const [activeMpesa, setActiveMpesa] = useState<PurchaseTokensMpesaResponse | null>(null)
  const [mpesaStatus, setMpesaStatus] = useState<TokenPurchaseStatusResponse | null>(null)
  const [mpesaPollCount, setMpesaPollCount] = useState(0)
  const [checkingMpesa, setCheckingMpesa] = useState(false)

  useEffect(() => {
    if (!activeMpesa) return
    const current = mpesaStatus?.status ?? activeMpesa.status
    if (current === 'Successful' || current === 'Failed') return
    if (mpesaPollCount >= 30) return

    const timer = window.setTimeout(() => {
      setMpesaPollCount((c) => c + 1)
      setCheckingMpesa(true)
      fetchTokenPurchaseStatus(activeMpesa.reference)
        .then((res) => {
          setMpesaStatus(res)
          if (res.status === 'Successful') {
            setMessageType('success')
            setMessage(
              `${formatNumber(res.tokenQuantity)} service tokens added to your account${res.mpesaReceipt ? ` (${res.mpesaReceipt})` : ''}!`,
            )
            setPage(1)
            setReloadTick((prev) => prev + 1)
          }
        })
        .catch(() => {
          // Keep polling quietly on transient network errors
        })
        .finally(() => setCheckingMpesa(false))
    }, 4000)

    return () => window.clearTimeout(timer)
  }, [activeMpesa, mpesaStatus, mpesaPollCount])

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

  const openBuyModal = (amount: number) => {
    if (!Number.isInteger(amount) || amount < 1 || amount > 100_000) {
      setMessageType('error')
      setMessage('Enter a whole token amount between 1 and 100,000.')
      return
    }
    setBuyModalAmount(amount)
    setPayMethod('mpesa')
    setBuyError('')
    setActiveMpesa(null)
    setMpesaStatus(null)
    setMpesaPollCount(0)
  }

  const closeBuyModal = () => {
    setBuyModalAmount(null)
    setBuyError('')
    setActiveMpesa(null)
    setMpesaStatus(null)
    setMpesaPollCount(0)
  }

  const handleConfirmPurchase = async () => {
    if (!buyModalAmount) return
    setBuyError('')
    setMessage('')

    const totalCost = buyModalAmount * pricePerToken

    if (payMethod === 'wallet') {
      setBuying(true)
      try {
        await purchaseTokensWithWallet(buyModalAmount, crypto.randomUUID())
        setMessageType('success')
        setMessage(
          `${formatNumber(buyModalAmount)} service tokens purchased for ${formatCurrency(totalCost)} from your wallet.`,
        )
        setCustomAmount('')
        setPage(1)
        setReloadTick((prev) => prev + 1)
        closeBuyModal()
      } catch (error) {
        setBuyError(
          error instanceof ApiError ? error.message : 'Unable to complete your token purchase.',
        )
      } finally {
        setBuying(false)
      }
      return
    }

    const compactPhone = mpesaPhone.trim().replace(/[\s-]/g, '')
    if (!/^(?:\+254|254|0)[17]\d{8}$/.test(compactPhone)) {
      setBuyError('Enter a valid Kenyan M-Pesa number, e.g. 0712345678 or 0112345678.')
      return
    }

    setBuying(true)
    try {
      const res = await purchaseTokensWithMpesa(buyModalAmount, compactPhone)
      setActiveMpesa(res)
      setMpesaStatus({
        reference: res.reference,
        status: res.status,
        tokenQuantity: res.tokenQuantity,
        amount: res.amount,
        updatedAt: new Date().toISOString(),
      })
      setMpesaPollCount(0)
      setCustomAmount('')
    } catch (error) {
      setBuyError(
        error instanceof ApiError
          ? error.message
          : 'Could not send M-Pesa prompt right now. Please try again.',
      )
    } finally {
      setBuying(false)
    }
  }

  const handleManualMpesaCheck = async () => {
    if (!activeMpesa) return
    setCheckingMpesa(true)
    setBuyError('')
    try {
      const res = await fetchTokenPurchaseStatus(activeMpesa.reference)
      setMpesaStatus(res)
      if (res.status === 'Successful') {
        setMessageType('success')
        setMessage(
          `${formatNumber(res.tokenQuantity)} service tokens added to your account${res.mpesaReceipt ? ` (${res.mpesaReceipt})` : ''}!`,
        )
        setPage(1)
        setReloadTick((prev) => prev + 1)
      }
    } catch (error) {
      setBuyError(
        error instanceof ApiError ? error.message : 'Unable to check payment status.',
      )
    } finally {
      setCheckingMpesa(false)
    }
  }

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
      description="Purchase prepaid credits, view your welcome bonus, and track usage history."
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
              setReloadTick((prev) => prev + 1)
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
              Your balance is below {formatNumber(lowBalanceThreshold)} tokens. Buy more tokens below to stay ready.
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
            <span>
              {message}{' '}
              {messageType === 'error' && message.toLowerCase().includes('wallet') && (
                <Link to="/wallet" className="font-semibold underline">
                  Go to Wallet
                </Link>
              )}
            </span>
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
            {totalAwarded > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                <Gift size={13} />
                {formatNumber(totalAwarded)} welcome tokens awarded
              </span>
            )}
          </div>

          <p className="mt-6 text-4xl font-bold tracking-tight tabular-nums">
            {loading && !account ? '—' : formatNumber(balance)}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Equivalent value: {formatCurrency(balance * pricePerToken)}
          </p>

          <button
            onClick={() =>
              document.getElementById('buy-tokens')?.scrollIntoView({ behavior: 'smooth' })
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
          <p className="mt-5 text-3xl font-bold tabular-nums text-slate-900">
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
            {formatNumber(totalCredits)} total credited
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel">
          <p className="text-sm text-slate-500">Available tokens</p>
          <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !account ? '—' : formatNumber(balance)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Welcome bonus</p>
          <p className="mt-3 text-2xl font-bold tabular-nums text-violet-700">
            {loading && !account ? '—' : formatNumber(totalAwarded)}
          </p>
          <p className="mt-1 text-xs text-slate-400">One-time registration reward</p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total purchased</p>
          <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !account ? '—' : formatNumber(totalPurchased)}
          </p>
        </div>
        <div className="panel">
          <p className="text-sm text-slate-500">Total consumed</p>
          <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
            {loading && !account ? '—' : formatNumber(totalConsumed)}
          </p>
        </div>
      </div>

      <div id="buy-tokens" className="panel mt-6 scroll-mt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Buy tokens</h3>
            <p className="mt-1 text-sm text-slate-500">
              Select a package or enter a custom amount. Pay directly via <strong>M-Pesa STK Push</strong> or from your available wallet balance ({formatCurrency(pricePerToken)} per token).
            </p>
          </div>
          <Link to="/wallet" className="text-xs font-semibold text-emerald-700 hover:underline">
            View wallet balance →
          </Link>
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
                disabled={buying}
                onClick={() => openBuyModal(amount)}
                className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Buy {formatNumber(amount)} tokens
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
                Total cost: {formatCurrency((Number(customAmount) || 0) * pricePerToken)}
              </p>
            </div>
            <button
              disabled={buying}
              onClick={() => openBuyModal(Number(customAmount))}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {buying ? 'Processing...' : 'Buy custom amount'}
            </button>
          </div>
        </div>
      </div>

      <div className="panel mt-6">
        <h3 className="font-bold text-slate-900">How token usage works</h3>
        <p className="mt-1 text-sm text-slate-500">
          Every new merchant receives 2 free welcome tokens upon signing up.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 p-5">
            <Link2 size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">Payment link creation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per new payment link.</p>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <Zap size={22} className="text-emerald-600" />
            <p className="mt-3 font-semibold text-slate-900">STK Push initiation</p>
            <p className="mt-1 text-sm text-slate-500">1 token per STK Push initiation.</p>
          </div>

          <div className="rounded-xl border border-slate-100 p-5">
            <RotateCcw size={22} className="text-blue-600" />
            <p className="mt-3 font-semibold text-slate-900">Rejected initiation</p>
            <p className="mt-1 text-sm text-slate-500">Eligible rejected requests return 1 token.</p>
          </div>
        </div>
      </div>

      <div className="panel mt-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Token history</h3>
            <p className="mt-1 text-sm text-slate-500">
              Track welcome bonuses, purchases, usage, refunds, and adjustments.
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
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setPage(1)
              setSearch(searchInput.trim())
            }}
            className="relative flex flex-1 gap-2"
          >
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
            onChange={(event) => {
              setPage(1)
              setFilter(event.target.value)
            }}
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
                    {search || filter !== 'All'
                      ? 'No token history matches your filters.'
                      : 'No token activity yet.'}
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
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {buyModalAmount !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Buy {formatNumber(buyModalAmount)} service tokens
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Total:{' '}
                  <strong className="text-slate-900">
                    {formatCurrency(buyModalAmount * pricePerToken)}
                  </strong>{' '}
                  ({formatCurrency(pricePerToken)} per token)
                </p>
              </div>
              <button
                type="button"
                onClick={closeBuyModal}
                aria-label="Close purchase modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {activeMpesa && (mpesaStatus?.status ?? activeMpesa.status) === 'Successful' ? (
              <div className="mt-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={28} />
                </div>
                <p className="mt-3 text-base font-bold text-slate-900">Tokens added!</p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatNumber(activeMpesa.tokenQuantity)} service tokens have been credited to your account.
                </p>
                {mpesaStatus?.mpesaReceipt && (
                  <p className="mt-2 font-mono text-xs font-semibold text-emerald-700">
                    M-Pesa Receipt: {mpesaStatus.mpesaReceipt}
                  </p>
                )}
                <button
                  type="button"
                  onClick={closeBuyModal}
                  className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Done
                </button>
              </div>
            ) : activeMpesa && (mpesaStatus?.status ?? activeMpesa.status) === 'Failed' ? (
              <div className="mt-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                  <XCircle size={28} />
                </div>
                <p className="mt-3 text-base font-bold text-slate-900">Payment not completed</p>
                <p className="mt-1 text-sm text-slate-600">
                  {mpesaStatus?.failureReason ||
                    'The M-Pesa prompt was cancelled or timed out. No tokens were charged.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMpesa(null)
                    setMpesaStatus(null)
                    setMpesaPollCount(0)
                    setBuyError('')
                  }}
                  className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Try again
                </button>
              </div>
            ) : activeMpesa ? (
              <div className="mt-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Loader2 size={24} className="animate-spin" />
                </div>
                <p className="mt-3 text-base font-bold text-slate-900">Check your phone</p>
                <p className="mt-1 text-sm text-slate-600">
                  Enter your M-Pesa PIN for{' '}
                  <strong>{formatCurrency(activeMpesa.amount)}</strong> sent to{' '}
                  <strong>{activeMpesa.phoneNumber}</strong>.
                </p>
                <p className="mt-2 font-mono text-xs text-slate-400">
                  Ref: {activeMpesa.reference}
                </p>
                {buyError && (
                  <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
                    {buyError}
                  </p>
                )}
                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    disabled={checkingMpesa}
                    onClick={() => void handleManualMpesaCheck()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <RefreshCw size={15} className={checkingMpesa ? 'animate-spin' : ''} />
                    {checkingMpesa ? 'Checking...' : 'Check payment status'}
                  </button>
                  <button
                    type="button"
                    onClick={closeBuyModal}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close (check later in history)
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod('mpesa')
                      setBuyError('')
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                      payMethod === 'mpesa'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Smartphone size={17} /> M-Pesa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod('wallet')
                      setBuyError('')
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                      payMethod === 'wallet'
                        ? 'border-slate-900 bg-slate-100 text-slate-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Wallet size={17} /> Wallet
                  </button>
                </div>

                {payMethod === 'mpesa' ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      M-Pesa phone number
                    </label>
                    <input
                      type="tel"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      placeholder="0712345678"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                    <p className="mt-1.5 text-xs text-slate-400">
                      You&apos;ll receive an M-Pesa prompt on this phone. Tokens are credited automatically once confirmed.
                    </p>
                  </div>
                ) : (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                    {formatCurrency(buyModalAmount * pricePerToken)} will be deducted instantly from
                    your available PesaHop wallet balance.
                  </p>
                )}

                {buyError && (
                  <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    {buyError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={buying}
                  onClick={() => void handleConfirmPurchase()}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {buying
                    ? payMethod === 'mpesa'
                      ? 'Sending M-Pesa prompt...'
                      : 'Processing...'
                    : payMethod === 'mpesa'
                      ? `Pay ${formatCurrency(buyModalAmount * pricePerToken)} with M-Pesa`
                      : `Pay ${formatCurrency(buyModalAmount * pricePerToken)} from wallet`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </SectionPage>
  )
}
