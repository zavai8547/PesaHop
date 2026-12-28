import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Smartphone,
  X,
  XCircle,
} from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { ApiError } from '../../services/api'
import {
  createDirectRequest,
  fetchDirectRequests,
  syncDirectRequestStatus,
  updateDirectRequestStatus,
} from '../../services/directRequests'
import type { DirectRequest, DirectRequestSummary } from '../../types/directRequest'

const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatAmount(value: number) {
  return `KSh ${value.toLocaleString('en-KE')}`
}

const emptySummary: DirectRequestSummary = {
  totalCount: 0,
  pendingCount: 0,
  successfulCount: 0,
  failedCount: 0,
}

export default function DirectRequestsPage() {
  const [requests, setRequests] = useState<DirectRequest[]>([])
  const [summary, setSummary] = useState<DirectRequestSummary>(emptySummary)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [syncingId, setSyncingId] = useState<string | null>(null)

  const loadPage = useCallback(async (targetPage: number) => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await fetchDirectRequests(targetPage, 20)
      setRequests(data.items)
      setSummary(data.summary)
      setPage(data.page)
      setTotalPages(data.totalPages)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to load payment requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    fetchDirectRequests(1, 20)
      .then((data) => {
        if (!active) return
        setRequests(data.items)
        setSummary(data.summary)
        setPage(data.page)
        setTotalPages(data.totalPages)
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err instanceof ApiError ? err.message : 'Unable to load payment requests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    const numericAmount = Number(amount)
    const normalizedPhone = phoneNumber.trim().replace(/[\s-]/g, '')

    if (!KENYAN_PHONE_REGEX.test(normalizedPhone)) {
      setError('Enter a valid Kenyan mobile number, e.g. 0712345678 or 0112345678.')
      return
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 250000) {
      setError('Enter an amount between KSh 1 and KSh 250,000.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createDirectRequest({
        customerName: customerName.trim(),
        phoneNumber: normalizedPhone,
        amount: numericAmount,
        description: description.trim(),
      })

      setCustomerName('')
      setPhoneNumber('')
      setAmount('')
      setDescription('')
      setShowModal(false)
      setNotice(`M-Pesa prompt sent (${created.transactionReference}) to ${created.phoneNumber}. Waiting for the customer to enter their PIN.`)
      await loadPage(1)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create payment request.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange(id: string, status: DirectRequest['status']) {
    setLoadError('')
    try {
      await updateDirectRequestStatus(id, status)
      await loadPage(page)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to update request status.')
    }
  }

  async function handleSyncStatus(request: DirectRequest) {
    setLoadError('')
    setNotice('')
    setSyncingId(request.id)
    try {
      const updated = await syncDirectRequestStatus(request.id)
      if (updated.status === 'Successful') {
        setNotice(`Payment confirmed (${updated.transactionReference})!`)
      } else if (updated.status === 'Failed') {
        setNotice(`Payment failed or was cancelled (${updated.transactionReference}).`)
      } else {
        setNotice(`Still waiting for M-Pesa confirmation (${updated.transactionReference}).`)
      }
      await loadPage(page)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to check payment status.')
    } finally {
      setSyncingId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Direct Requests"
        description="Request payments directly from customers through M-Pesa STK Push."
        action={
          <button className="primary-button" onClick={() => { setError(''); setShowModal(true) }}>
            <Plus size={16} /> New payment request
          </button>
        }
      />

      {notice && (
        <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      {loadError && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total requests</p>
            <Activity className="text-emerald-700" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.totalCount}</p>
          <p className="mt-2 text-xs text-slate-400">All created requests</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Clock3 className="text-amber-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.pendingCount}</p>
          <p className="mt-2 text-xs text-slate-400">Awaiting customer payment</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Successful</p>
            <CheckCircle2 className="text-emerald-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.successfulCount}</p>
          <p className="mt-2 text-xs text-slate-400">Confirmed requests</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Failed</p>
            <XCircle className="text-rose-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.failedCount}</p>
          <p className="mt-2 text-xs text-slate-400">Unsuccessful requests</p>
        </div>
      </div>

      <div className="panel">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Payment requests</h3>
            <p className="mt-1 text-sm text-slate-500">
              Track the STK Push requests created for your customers.
            </p>
          </div>
          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {summary.totalCount} {summary.totalCount === 1 ? 'request' : 'requests'}
          </span>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">Loading payment requests...</div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
              <Smartphone size={26} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">No payment requests yet</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Create a request to see it saved here and mirrored in your transactions ledger.
            </p>
            <button className="primary-button mt-5" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New payment request
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                    <th className="py-3 pr-4">Customer</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 text-right">Dev actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(request => (
                    <tr key={request.id} className="border-b border-slate-50">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-800">{request.customerName}</p>
                        <p className="mt-1 text-xs text-slate-400">{request.phoneNumber}</p>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-500">
                        {request.transactionReference}
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {formatAmount(request.amount)}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{request.description}</td>
                      <td className="px-4 py-4 text-slate-500">{formatDate(request.createdAt)}</td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          request.status === 'Successful'
                            ? 'bg-emerald-50 text-emerald-700'
                            : request.status === 'Failed'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700'
                        }`}>
                          {request.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4">
                        <div className="flex justify-end gap-2">
                          {request.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => void handleSyncStatus(request)}
                                disabled={syncingId === request.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                title="Check live M-Pesa status"
                              >
                                <RefreshCw size={13} className={syncingId === request.id ? 'animate-spin' : ''} />
                                {syncingId === request.id ? 'Checking...' : 'Check status'}
                              </button>
                              <button
                                onClick={() => void handleStatusChange(request.id, 'Successful')}
                                className="rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                title="Simulate successful payment (dev only)"
                              >
                                Success
                              </button>
                              <button
                                onClick={() => void handleStatusChange(request.id, 'Failed')}
                                className="rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                title="Simulate failed payment (dev only)"
                              >
                                Fail
                              </button>
                            </>
                          )}
                          {request.status !== 'Pending' && (
                            <button
                              onClick={() => void handleStatusChange(request.id, 'Pending')}
                              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => void loadPage(page - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => void loadPage(page + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">New payment request</h3>
                <p className="mt-1 text-sm text-slate-500">Prepare an M-Pesa STK Push request.</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Customer name <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  value={customerName}
                  onChange={event => setCustomerName(event.target.value)}
                  maxLength={80}
                  placeholder="e.g. John Kamau"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  M-Pesa phone number
                </label>
                <input
                  required
                  value={phoneNumber}
                  onChange={event => setPhoneNumber(event.target.value)}
                  inputMode="tel"
                  placeholder="0712345678"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Kenyan mobile number beginning with 07, 01, or +254.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Amount (KSh)
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  max="250000"
                  step="1"
                  value={amount}
                  onChange={event => setAmount(event.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Payment description
                </label>
                <input
                  value={description}
                  onChange={event => setDescription(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Monthly subscription"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Records are persisted in MySQL with a linked transaction. Live M-Pesa STK Push delivery will be connected next.
              </div>

              {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="primary-button">
                  {submitting ? 'Creating...' : 'Create request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
