import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Clock3,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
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
} from '../../services/directRequests'
import type { DirectRequest, DirectRequestSummary } from '../../types/directRequest'

const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/
const POLL_INTERVAL_MS = 4000
const MAX_POLL_ATTEMPTS = 30 // ~2 minutes

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatAmount(value: number) {
  return `KSh ${value.toLocaleString('en-KE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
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
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Successful' | 'Failed'>('All')

  const [showModal, setShowModal] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [activeRequest, setActiveRequest] = useState<DirectRequest | null>(null)
  const [pollCount, setPollCount] = useState(0)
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

  // Auto-poll PayHero while the active STK modal is open and still Pending
  useEffect(() => {
    if (!showModal || !activeRequest || activeRequest.status !== 'Pending') return
    if (pollCount >= MAX_POLL_ATTEMPTS) return

    const timer = window.setTimeout(() => {
      setPollCount((c) => c + 1)
      setSyncingId(activeRequest.id)
      syncDirectRequestStatus(activeRequest.id)
        .then((updated) => {
          setActiveRequest(updated)
          if (updated.status === 'Successful') {
            setNotice(
              `Payment confirmed (${updated.transactionReference})${updated.mpesaReceipt ? ` · Receipt ${updated.mpesaReceipt}` : ''}!`,
            )
            void loadPage(1)
          } else if (updated.status === 'Failed') {
            void loadPage(1)
          }
        })
        .catch(() => {
          // Ignore transient polling failures
        })
        .finally(() => {
          setSyncingId(null)
        })
    }, POLL_INTERVAL_MS)

    return () => window.clearTimeout(timer)
  }, [showModal, activeRequest, pollCount, loadPage])

  function openNewModal(prefill?: DirectRequest) {
    setError('')
    setActiveRequest(null)
    setPollCount(0)
    if (prefill) {
      setCustomerName(prefill.customerName === 'Customer' ? '' : prefill.customerName)
      setPhoneNumber(prefill.phoneNumber)
      setAmount(String(prefill.amount))
      setDescription(prefill.description)
    } else {
      setCustomerName('')
      setPhoneNumber('')
      setAmount('')
      setDescription('')
    }
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setActiveRequest(null)
    setPollCount(0)
    setError('')
  }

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

      setActiveRequest(created)
      setPollCount(0)
      setNotice(
        `M-Pesa prompt sent (${created.transactionReference}) to ${created.phoneNumber}. Waiting for the customer to enter their PIN.`,
      )
      await loadPage(1)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not send M-Pesa prompt right now. Please try again.',
      )
      await loadPage(1)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSyncStatus(request: DirectRequest, fromModal = false) {
    setLoadError('')
    if (fromModal) setError('')
    setNotice('')
    setSyncingId(request.id)
    try {
      const updated = await syncDirectRequestStatus(request.id)
      if (fromModal) setActiveRequest(updated)
      if (updated.status === 'Successful') {
        setNotice(
          `Payment confirmed (${updated.transactionReference})${updated.mpesaReceipt ? ` · Receipt ${updated.mpesaReceipt}` : ''}!`,
        )
      } else if (updated.status === 'Failed') {
        setNotice(
          `Payment not completed (${updated.transactionReference}): ${updated.failureReason || 'Cancelled or failed on M-Pesa.'}`,
        )
      } else {
        setNotice(`Still waiting for customer M-Pesa PIN (${updated.transactionReference}).`)
      }
      await loadPage(page)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to check payment status.'
      if (fromModal) setError(msg)
      else setLoadError(msg)
    } finally {
      setSyncingId(null)
    }
  }

  const visibleRequests =
    statusFilter === 'All' ? requests : requests.filter((r) => r.status === statusFilter)

  return (
    <>
      <PageHeader
        title="Direct Requests"
        description="Send instant M-Pesa STK Push payment prompts straight to your customers' phones."
        action={
          <button className="primary-button" onClick={() => openNewModal()}>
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
          <p className="mt-2 text-xs text-slate-400">All M-Pesa prompts sent</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Clock3 className="text-amber-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.pendingCount}</p>
          <p className="mt-2 text-xs text-slate-400">Awaiting customer PIN</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Successful</p>
            <CheckCircle2 className="text-emerald-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.successfulCount}</p>
          <p className="mt-2 text-xs text-slate-400">Confirmed payments</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Failed</p>
            <XCircle className="text-rose-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.failedCount}</p>
          <p className="mt-2 text-xs text-slate-400">Cancelled or failed</p>
        </div>
      </div>

      <div className="panel">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Payment requests</h3>
            <p className="mt-1 text-sm text-slate-500">
              Track live M-Pesa STK Push prompts sent to your customers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Pending', 'Successful', 'Failed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-[#0B1D35] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">Loading payment requests...</div>
        ) : visibleRequests.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
              <Smartphone size={26} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">
              {requests.length === 0 ? 'No payment requests yet' : `No ${statusFilter.toLowerCase()} requests`}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Send an M-Pesa STK Push directly to a customer&apos;s phone and watch confirmation appear here.
            </p>
            <button className="primary-button mt-5" onClick={() => openNewModal()}>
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
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => (
                    <tr key={request.id} className="border-b border-slate-50 align-top">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-800">{request.customerName}</p>
                        <p className="mt-1 text-xs text-slate-400">{request.phoneNumber}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-mono text-xs font-medium text-slate-700">
                          {request.transactionReference}
                        </p>
                        {request.mpesaReceipt && (
                          <p className="mt-1 font-mono text-[11px] font-semibold text-emerald-700">
                            Receipt: {request.mpesaReceipt}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {formatAmount(request.amount)}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{request.description}</td>
                      <td className="px-4 py-4 text-xs text-slate-500">
                        {formatDate(request.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            request.status === 'Successful'
                              ? 'bg-emerald-50 text-emerald-700'
                              : request.status === 'Failed'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {request.status}
                        </span>
                        {request.status === 'Failed' && request.failureReason && (
                          <p className="mt-1 max-w-[200px] text-[11px] leading-4 text-rose-600">
                            {request.failureReason}
                          </p>
                        )}
                      </td>
                      <td className="py-4 pl-4">
                        <div className="flex justify-end gap-2">
                          {request.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => void handleSyncStatus(request)}
                              disabled={syncingId === request.id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                              <RefreshCw
                                size={13}
                                className={syncingId === request.id ? 'animate-spin' : ''}
                              />
                              {syncingId === request.id ? 'Checking...' : 'Check status'}
                            </button>
                          )}
                          {request.status === 'Failed' && (
                            <button
                              type="button"
                              onClick={() => openNewModal(request)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              <RotateCcw size={13} />
                              Resend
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
                <h3 className="text-lg font-bold text-slate-900">
                  {activeRequest ? 'M-Pesa prompt status' : 'Send M-Pesa STK Push'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {activeRequest
                    ? `Reference ${activeRequest.transactionReference}`
                    : 'Enter customer details to send an instant payment prompt.'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {activeRequest && activeRequest.status === 'Successful' ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={32} />
                </div>
                <h4 className="mt-4 text-lg font-bold text-slate-900">Payment confirmed!</h4>
                <p className="mt-2 text-sm text-slate-600">
                  <strong>{formatAmount(activeRequest.amount)}</strong> received from{' '}
                  <strong>{activeRequest.phoneNumber}</strong>.
                </p>
                {activeRequest.mpesaReceipt && (
                  <p className="mt-3 inline-block rounded-lg bg-emerald-50 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                    M-Pesa Receipt: {activeRequest.mpesaReceipt}
                  </p>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  className="primary-button mt-6 w-full justify-center"
                >
                  Done
                </button>
              </div>
            ) : activeRequest && activeRequest.status === 'Failed' ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                  <XCircle size={32} />
                </div>
                <h4 className="mt-4 text-lg font-bold text-slate-900">Payment not completed</h4>
                <p className="mt-2 text-sm text-slate-600">
                  {activeRequest.failureReason ||
                    'The customer cancelled or the M-Pesa prompt timed out.'}
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewModal(activeRequest)}
                    className="primary-button gap-1.5"
                  >
                    <RotateCcw size={15} /> Try again
                  </button>
                </div>
              </div>
            ) : activeRequest ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Loader2 size={28} className="animate-spin" />
                </div>
                <h4 className="mt-4 text-lg font-bold text-slate-900">Waiting for customer PIN</h4>
                <p className="mt-2 text-sm text-slate-600">
                  Prompt for <strong>{formatAmount(activeRequest.amount)}</strong> sent to{' '}
                  <strong>{activeRequest.phoneNumber}</strong>.
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {pollCount >= MAX_POLL_ATTEMPTS
                    ? 'Still pending. Click below to re-check or close and track it in the table.'
                    : 'Checking M-Pesa status automatically every few seconds...'}
                </p>

                {error && <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{error}</p>}

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    disabled={syncingId === activeRequest.id}
                    onClick={() => void handleSyncStatus(activeRequest, true)}
                    className="primary-button w-full justify-center gap-2 disabled:opacity-60"
                  >
                    <RefreshCw size={15} className={syncingId === activeRequest.id ? 'animate-spin' : ''} />
                    {syncingId === activeRequest.id ? 'Checking...' : 'Check status now'}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close (track in table)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Customer name <span className="text-slate-400">(optional)</span>
                  </label>
                  <input
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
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
                    onChange={(event) => setPhoneNumber(event.target.value)}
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
                    onChange={(event) => setAmount(event.target.value)}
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
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={120}
                    placeholder="e.g. Monthly subscription"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                  An M-Pesa STK Push prompt will be sent immediately to the customer&apos;s phone to complete payment.
                </div>

                {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="primary-button">
                    {submitting ? 'Sending prompt...' : 'Send M-Pesa prompt'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
