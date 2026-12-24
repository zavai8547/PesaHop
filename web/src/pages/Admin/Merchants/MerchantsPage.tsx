import { useCallback, useEffect, useState } from 'react'
import type { MerchantStatus } from '../../../types/admin'
import { ApiError } from '../../../services/api'
import {
  fetchAdminMerchants,
  updateAdminMerchantStatus,
  type AdminMerchantDto,
  type AdminMerchantSummaryDto,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

const emptySummary: AdminMerchantSummaryDto = {
  totalCount: 0,
  activeCount: 0,
  pendingCount: 0,
  suspendedCount: 0,
}

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState<AdminMerchantDto[]>([])
  const [summary, setSummary] = useState<AdminMerchantSummaryDto>(emptySummary)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<AdminMerchantDto | null>(null)

  const reload = useCallback(async (targetPage: number, term: string, status: string) => {
    setError('')
    try {
      const data = await fetchAdminMerchants({
        page: targetPage,
        pageSize: 20,
        search: term,
        status,
      })
      setMerchants(data.items)
      setSummary(data.summary)
      setTotalPages(data.totalPages)
      setTotalCount(data.totalCount)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load merchants.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(() => {
      fetchAdminMerchants({
        page,
        pageSize: 20,
        search,
        status: statusFilter,
      })
        .then((data) => {
          if (!active) return
          setMerchants(data.items)
          setSummary(data.summary)
          setTotalPages(data.totalPages)
          setTotalCount(data.totalCount)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err instanceof ApiError ? err.message : 'Unable to load merchants.')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 200)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, search, statusFilter])

  async function changeStatus(merchant: AdminMerchantDto, nextStatus: MerchantStatus) {
    const confirmed = window.confirm(
      `Set ${merchant.businessName} (${merchant.email}) status to ${nextStatus}?`,
    )
    if (!confirmed) return

    setError('')
    setActionMessage('')
    setUpdatingId(merchant.id)
    try {
      const updated = await updateAdminMerchantStatus(merchant.id, nextStatus)
      setSelected(updated)
      setActionMessage(`${updated.businessName} is now ${updated.status}.`)
      await reload(page, search, statusFilter)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update merchant status.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Merchant Management"
        description="Review merchant accounts, monitor activity and manage account status."
      />

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {actionMessage && (
        <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {actionMessage}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total accounts" value={String(summary.totalCount)} detail="Registered in MySQL" />
        <AdminMetricCard label="Active" value={String(summary.activeCount)} />
        <AdminMetricCard label="Pending review" value={String(summary.pendingCount)} />
        <AdminMetricCard label="Suspended" value={String(summary.suspendedCount)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search business, owner, email or phone..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Transactions</th>
                <th className="px-5 py-3 font-semibold">Successful Volume</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6}><AdminEmptyState message="Loading merchants..." /></td></tr>
              ) : merchants.map((merchant) => (
                <tr key={merchant.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <button onClick={() => setSelected(merchant)} className="text-left">
                      <span className="block font-semibold text-slate-900 hover:underline">{merchant.businessName}</span>
                      <span className="mt-1 block text-xs text-slate-500">{merchant.ownerName}</span>
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-700">{merchant.email}</span>
                    <span className="mt-1 block text-xs text-slate-500">{merchant.phone}</span>
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">{merchant.totalTransactions.toLocaleString()}</td>
                  <td className="px-5 py-4 font-medium tabular-nums text-slate-800">{formatKes(merchant.totalVolume)}</td>
                  <td className="px-5 py-4"><AdminStatusBadge status={merchant.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelected(merchant)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && merchants.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No merchants match your search." /></td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Showing {merchants.length} of {totalCount} matching accounts</span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <span>Page {page} of {totalPages}</span>
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wide text-slate-400">{selected.id}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.businessName}</h2>
                <p className="mt-1 text-sm text-slate-500">Merchant account details</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100" aria-label="Close">✕</button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Account status</p>
                <div className="mt-2"><AdminStatusBadge status={selected.status} /></div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Joined</p>
                <p className="mt-2 text-sm font-semibold text-slate-800">{formatAdminDate(selected.createdAt)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Transaction count</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{selected.totalTransactions}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Successful volume</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{formatKes(selected.totalVolume)}</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p><span className="text-slate-500">Account owner:</span> <strong>{selected.ownerName}</strong></p>
              <p><span className="text-slate-500">Email:</span> {selected.email}</p>
              <p><span className="text-slate-500">Phone:</span> {selected.phone}</p>
              <p><span className="text-slate-500">Country:</span> {selected.country}</p>
              <p><span className="text-slate-500">Last login:</span> {selected.lastLoginAt ? formatAdminDate(selected.lastLoginAt) : 'Never'}</p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                Close
              </button>
              {selected.status !== 'Active' && (
                <button
                  disabled={updatingId === selected.id}
                  onClick={() => void changeStatus(selected, 'Active')}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {updatingId === selected.id ? 'Updating...' : 'Activate merchant'}
                </button>
              )}
              {selected.status !== 'Suspended' && (
                <button
                  disabled={updatingId === selected.id}
                  onClick={() => void changeStatus(selected, 'Suspended')}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {updatingId === selected.id ? 'Updating...' : 'Suspend merchant'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
