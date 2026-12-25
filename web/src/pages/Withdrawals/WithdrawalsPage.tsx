import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  Plus,
  Search,
  XCircle,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'
import { ApiError } from '../../services/api'
import {
  createWithdrawal,
  fetchMerchantWithdrawals,
  fetchWithdrawalQuote,
  type PagedWithdrawalsResponse,
  type WithdrawalDto,
  type WithdrawalFeeQuoteDto,
  type WithdrawalMethod,
} from '../../services/wallet'

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'Paid':
      return 'bg-emerald-50 text-emerald-700'
    case 'Approved':
    case 'Processing':
      return 'bg-blue-50 text-blue-700'
    case 'Rejected':
    case 'Failed':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-amber-50 text-amber-700'
  }
}

export default function WithdrawalsPage() {
  const [data, setData] = useState<PagedWithdrawalsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<WithdrawalDto | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<WithdrawalMethod>('M-Pesa')
  const [accountName, setAccountName] = useState('')
  const [destination, setDestination] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const [quote, setQuote] = useState<WithdrawalFeeQuoteDto | null>(null)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    fetchMerchantWithdrawals({
      page,
      pageSize: 20,
      search,
      status: statusFilter,
    })
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load withdrawals.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, search, statusFilter, reloadTick])

  useEffect(() => {
    const parsed = Number(amount)
    if (!showForm || !Number.isFinite(parsed) || parsed < 100 || parsed > 500_000) {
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
  }, [amount, method, showForm])

  const parsedAmount = Number(amount)
  const activeQuote =
    quote && quote.amount === parsedAmount && quote.method === method ? quote : null

  const items = data?.items ?? []
  const summary = data?.summary
  const limits = data?.limits

  const submitWithdrawal = async (event: React.FormEvent) => {
    event.preventDefault()
    setFormError('')

    if (!Number.isFinite(parsedAmount) || parsedAmount < 100 || parsedAmount > 500_000) {
      setFormError('Enter an amount between KES 100.00 and KES 500,000.00.')
      return
    }
    if (accountName.trim().length < 2 || destination.trim().length < 5) {
      setFormError('Complete the account holder name and destination details.')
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
      setBanner(
        `Withdrawal ${created.reference} submitted. ${formatKES(created.amount)} reserved from your available balance.`,
      )
      setAmount('')
      setAccountName('')
      setDestination('')
      setQuote(null)
      setIdempotencyKey(crypto.randomUUID())
      setShowForm(false)
      setPage(1)
      setReloadTick((t) => t + 1)
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Unable to create withdrawal request.')
    } finally {
      setSubmitting(false)
    }
  }

  function exportCSV() {
    const headers = [
      'Reference',
      'Amount',
      'Fee',
      'Net Amount',
      'Method',
      'Account Name',
      'Destination',
      'Status',
      'Provider Reference',
      'Date',
    ]
    const rows = items.map((item) => [
      item.reference,
      item.amount,
      item.fee,
      item.netAmount,
      item.method,
      item.accountName,
      item.destination,
      item.status,
      item.providerReference ?? '',
      item.createdAt,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pesahop-withdrawals.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <SectionPage
      title="Withdrawals"
      description="Create idempotent payout requests and track finance review and settlement status."
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {banner && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <span>{banner}</span>
            <button onClick={() => setBanner('')} className="text-xs font-semibold underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total requested</p>
              <Banknote size={19} className="text-slate-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {formatKES(summary?.totalRequested ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400">{summary?.totalCount ?? 0} requests</p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pending / in flight</p>
              <Clock3 size={19} className="text-amber-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {(summary?.pendingCount ?? 0) + (summary?.approvedCount ?? 0) + (summary?.processingCount ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {formatKES(summary?.pendingAmount ?? 0)} held
            </p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Paid out</p>
              <CheckCircle2 size={19} className="text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {formatKES(summary?.totalPaid ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400">{summary?.paidCount ?? 0} paid payouts</p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Rejected / failed</p>
              <XCircle size={19} className="text-red-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {(summary?.rejectedCount ?? 0) + (summary?.failedCount ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400">Released back to wallet</p>
          </div>
        </div>

        {limits && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600 flex flex-wrap gap-x-6 gap-y-2">
            <span>
              Daily limit: <strong>{formatKES(limits.usedToday)}</strong> / {formatKES(limits.dailyLimit)} used
            </span>
            <span>
              Remaining today: <strong className="text-emerald-700">{formatKES(limits.remainingToday)}</strong>
            </span>
            <span>
              Open requests: <strong>{limits.currentOpenWithdrawals}</strong> / {limits.maxOpenWithdrawals}
            </span>
          </div>
        )}

        <div className="panel">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">Withdrawal management</h3>
              <p className="mt-1 text-sm text-slate-500">
                Payouts are reviewed by Finance Admin and settled with a unique provider reference.
              </p>
            </div>
            <button
              className="primary-button"
              onClick={() => {
                setShowForm((prev) => !prev)
                setFormError('')
                setIdempotencyKey(crypto.randomUUID())
              }}
            >
              <Plus size={17} /> New withdrawal
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={(e) => void submitWithdrawal(e)}
              className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <h4 className="font-semibold text-slate-900">Create withdrawal request</h4>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="form-label">
                  Amount (KES)
                  <input
                    className="form-input"
                    type="number"
                    min="100"
                    max="500000"
                    step="0.01"
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value)
                      setIdempotencyKey(crypto.randomUUID())
                    }}
                    placeholder="Min 100.00"
                    required
                  />
                </label>

                <label className="form-label">
                  Withdrawal method
                  <select
                    className="form-input"
                    value={method}
                    onChange={(event) => {
                      setMethod(event.target.value as WithdrawalMethod)
                      setDestination('')
                      setIdempotencyKey(crypto.randomUUID())
                    }}
                  >
                    <option value="M-Pesa">M-Pesa</option>
                    <option value="Bank">Bank transfer</option>
                  </select>
                </label>

                <label className="form-label">
                  Account holder name
                  <input
                    className="form-input"
                    value={accountName}
                    onChange={(event) => {
                      setAccountName(event.target.value)
                      setIdempotencyKey(crypto.randomUUID())
                    }}
                    placeholder="Full name or business name"
                    required
                  />
                </label>

                <label className="form-label">
                  {method === 'M-Pesa' ? 'M-Pesa phone number' : 'Bank account details'}
                  <input
                    className="form-input"
                    value={destination}
                    onChange={(event) => {
                      setDestination(event.target.value)
                      setIdempotencyKey(crypto.randomUUID())
                    }}
                    placeholder={method === 'M-Pesa' ? '0712345678' : 'Bank name & account number'}
                    required
                  />
                </label>
              </div>

              {activeQuote && (
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                  <span>Fee: <strong>{formatKES(activeQuote.fee)}</strong></span>
                  <span>Net payout: <strong className="text-emerald-700">{formatKES(activeQuote.netAmount)}</strong></span>
                </div>
              )}

              {formError && <p className="mt-4 text-sm text-red-700">{formError}</p>}

              <div className="mt-5 flex flex-wrap gap-3">
                <button type="submit" disabled={submitting} className="primary-button disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit request'}
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
                  onClick={() => {
                    setShowForm(false)
                    setFormError('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex flex-col gap-3 lg:flex-row">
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
                  className="form-input pl-10"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search reference, account name or destination..."
                />
              </div>
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Search
              </button>
            </form>

            <select
              className="form-input lg:w-48"
              value={statusFilter}
              onChange={(event) => {
                setPage(1)
                setStatusFilter(event.target.value)
              }}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Processing">Processing</option>
              <option value="Paid">Paid</option>
              <option value="Rejected">Rejected</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              onClick={exportCSV}
              disabled={items.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3 font-semibold">Reference</th>
                  <th className="px-3 py-3 font-semibold">Gross / Net</th>
                  <th className="px-3 py-3 font-semibold">Method</th>
                  <th className="px-3 py-3 font-semibold">Destination</th>
                  <th className="px-3 py-3 font-semibold">Requested</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-4">
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {item.reference}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">{item.accountName}</span>
                    </td>
                    <td className="px-3 py-4">
                      <span className="block font-semibold tabular-nums text-slate-800">
                        {formatKES(item.amount)}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-400">
                        Net: {formatKES(item.netAmount)}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-slate-600">{item.method}</td>
                    <td className="px-3 py-4 text-slate-600">{item.destination}</td>
                    <td className="px-3 py-4 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString('en-KE')}
                    </td>
                    <td className="px-3 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right">
                      <button
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                      >
                        <Eye size={15} /> Details
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-12 text-center">
                      <Banknote className="mx-auto text-slate-300" size={30} />
                      <p className="mt-3 font-semibold text-slate-700">No withdrawal requests found</p>
                      <p className="mt-1 text-sm text-slate-400">Create a request or adjust your filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row">
            <span>
              Showing {items.length} of {data?.totalCount ?? 0} requests
              {data && data.totalPages > 0 ? ` · Page ${data.page} of ${data.totalPages}` : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <button
                disabled={page >= (data?.totalPages ?? 0) || loading}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Withdrawal details</h3>
                <p className="mt-1 font-mono text-xs text-slate-500">{selected.reference}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close details"
              >
                <XCircle size={21} />
              </button>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Gross amount held</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                  {formatKES(selected.amount)}
                </p>
                <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(selected.status)}`}>
                  {selected.status}
                </span>
              </div>

              {[
                ['Processing fee', formatKES(selected.fee)],
                ['Net payout', formatKES(selected.netAmount)],
                ['Account holder', selected.accountName],
                ['Method', selected.method],
                ['Destination', selected.destination],
                ['Requested', new Date(selected.createdAt).toLocaleString('en-KE')],
                ...(selected.providerReference ? [['Provider ref', selected.providerReference]] : []),
                ...(selected.reviewedAt ? [['Reviewed', new Date(selected.reviewedAt).toLocaleString('en-KE')]] : []),
                ...(selected.paidAt ? [['Paid at', new Date(selected.paidAt).toLocaleString('en-KE')]] : []),
                ...(selected.reviewNote ? [['Review note', selected.reviewNote]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-right font-semibold text-slate-800">{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelected(null)}
              className="mt-6 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </SectionPage>
  )
}
