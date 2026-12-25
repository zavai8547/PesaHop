import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  fetchAdminWithdrawals,
  reviewAdminWithdrawal,
  type AdminWithdrawalDto,
  type PagedAdminWithdrawals,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminWithdrawalsPage() {
  const [data, setData] = useState<PagedAdminWithdrawals | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState<AdminWithdrawalDto | null>(null)
  const [reviewNote, setReviewNote] = useState('')
  const [providerReference, setProviderReference] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    fetchAdminWithdrawals({ page, pageSize: 20, search, status: statusFilter })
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

  const openReview = (withdrawal: AdminWithdrawalDto) => {
    setSelected(withdrawal)
    setReviewNote('')
    setProviderReference('')
    setReviewError('')
  }

  const transition = async (
    targetStatus: 'Approved' | 'Processing' | 'Paid' | 'Rejected' | 'Failed',
  ) => {
    if (!selected) return

    if ((targetStatus === 'Rejected' || targetStatus === 'Failed') && reviewNote.trim().length < 3) {
      setReviewError(`Provide a reason (min 3 characters) to mark this withdrawal ${targetStatus}.`)
      return
    }
    if (targetStatus === 'Paid' && providerReference.trim().length < 4) {
      setReviewError('Enter the unique payment provider reference (min 4 characters) to mark Paid.')
      return
    }

    setBusy(true)
    setReviewError('')
    try {
      const updated = await reviewAdminWithdrawal(selected.id, {
        status: targetStatus,
        reviewNote: reviewNote.trim() || undefined,
        providerReference: targetStatus === 'Paid' ? providerReference.trim() : undefined,
      })
      setSelected(updated)
      setReviewNote('')
      setProviderReference('')
      setBanner(`Withdrawal ${updated.reference} moved to ${updated.status}.`)
      setReloadTick((t) => t + 1)
    } catch (err) {
      setReviewError(err instanceof ApiError ? err.message : 'Could not update withdrawal status.')
    } finally {
      setBusy(false)
    }
  }

  const withdrawals = data?.items ?? []
  const summary = data?.summary

  return (
    <div>
      <AdminPageHeader
        title="Withdrawal Management"
        description="Enforce strict state-machine payouts with atomic holds, separation of duties, and unique provider references."
        action={
          <button
            onClick={() => {
              setLoading(true)
              setReloadTick((t) => t + 1)
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        }
      />

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {banner && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{banner}</span>
          <button onClick={() => setBanner('')} className="text-xs font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total requests" value={String(summary?.totalCount ?? 0)} />
        <AdminMetricCard
          label="Awaiting review"
          value={String(summary?.pendingCount ?? 0)}
          detail="Pending finance review"
        />
        <AdminMetricCard
          label="Held / in flight"
          value={formatKes(summary?.pendingAmount ?? 0)}
          detail={`${(summary?.approvedCount ?? 0) + (summary?.processingCount ?? 0)} approved or processing`}
        />
        <AdminMetricCard
          label="Total paid out"
          value={formatKes(summary?.totalPaid ?? 0)}
          detail={`${summary?.paidCount ?? 0} settled payouts`}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setPage(1)
              setSearch(searchInput.trim())
            }}
            className="flex flex-1 gap-2"
          >
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search reference, merchant or destination..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Search
            </button>
          </form>
          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1)
              setStatusFilter(event.target.value)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Processing">Processing</option>
            <option value="Paid">Paid</option>
            <option value="Rejected">Rejected</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Request</th>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Destination</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.map((withdrawal) => (
                <tr key={withdrawal.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {withdrawal.reference}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {formatAdminDate(withdrawal.createdAt)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{withdrawal.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{withdrawal.merchantEmail}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{withdrawal.destination}</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {withdrawal.method} · {withdrawal.accountName}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block font-semibold tabular-nums text-slate-900">
                      {formatKes(withdrawal.amount)}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Net: {formatKes(withdrawal.netAmount)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <AdminStatusBadge status={withdrawal.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => openReview(withdrawal)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && withdrawals.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState message="No withdrawal requests match your filters." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {withdrawals.length} of {data?.totalCount ?? 0} requests
            {data && data.totalPages > 0 ? ` · Page ${data.page} of ${data.totalPages}` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft size={13} /> Prev
            </button>
            <button
              disabled={page >= (data?.totalPages ?? 0) || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40"
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Withdrawal workflow
                </p>
                <h2 className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {selected.reference}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Gross amount held</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
                {formatKes(selected.amount)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <AdminStatusBadge status={selected.status} />
                <span className="text-xs text-slate-500">
                  Fee {formatKes(selected.fee)} · Net payout {formatKes(selected.netAmount)}
                </span>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Merchant</dt>
                <dd className="font-semibold text-slate-800">{selected.merchantName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Method</dt>
                <dd className="font-semibold text-slate-800">{selected.method}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Account name</dt>
                <dd className="font-semibold text-slate-800">{selected.accountName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Destination</dt>
                <dd className="font-semibold text-slate-800">{selected.destination}</dd>
              </div>
              {selected.providerReference && (
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Provider reference</dt>
                  <dd className="font-mono text-xs font-semibold text-emerald-700">
                    {selected.providerReference}
                  </dd>
                </div>
              )}
              {selected.reviewNote && (
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Last review note</dt>
                  <dd className="text-slate-800">{selected.reviewNote}</dd>
                </div>
              )}
            </dl>

            {reviewError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {reviewError}
              </p>
            )}

            {selected.status === 'Pending' ||
            selected.status === 'Approved' ||
            selected.status === 'Processing' ? (
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <input
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Review note (required for Reject or Fail)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-slate-400"
                />

                {selected.status === 'Processing' && (
                  <input
                    value={providerReference}
                    onChange={(e) => setProviderReference(e.target.value)}
                    placeholder="Unique payment provider reference (required for Paid)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-slate-400"
                  />
                )}

                <div className="flex flex-wrap justify-end gap-2">
                  {selected.status === 'Pending' && (
                    <>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Rejected')}
                        className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Reject & release hold
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Approved')}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Approve
                      </button>
                    </>
                  )}
                  {selected.status === 'Approved' && (
                    <>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Rejected')}
                        className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Reject & release hold
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Processing')}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Mark Processing
                      </button>
                    </>
                  )}
                  {selected.status === 'Processing' && (
                    <>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Failed')}
                        className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Mark Failed & release
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => void transition('Paid')}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Confirm Paid
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  This withdrawal is in terminal state <strong>{selected.status}</strong> and cannot be modified.
                </p>
                <button
                  onClick={() => setSelected(null)}
                  className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
