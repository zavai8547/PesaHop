import { useEffect, useState } from 'react'
import { ApiError } from '../../../services/api'
import {
  fetchAdminTransactions,
  type AdminTransactionDto,
  type AdminTransactionSummaryDto,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

const emptySummary: AdminTransactionSummaryDto = {
  totalCount: 0,
  successfulVolume: 0,
  successfulCount: 0,
  pendingCount: 0,
  failedCount: 0,
  reversedCount: 0,
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransactionDto[]>([])
  const [summary, setSummary] = useState<AdminTransactionSummaryDto>(emptySummary)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [methodFilter, setMethodFilter] = useState('All')
  const [selected, setSelected] = useState<AdminTransactionDto | null>(null)

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(() => {
      fetchAdminTransactions({
        page,
        pageSize: 20,
        search,
        status: statusFilter,
        method: methodFilter,
      })
        .then((data) => {
          if (!active) return
          setTransactions(data.items)
          setSummary(data.summary)
          setTotalPages(data.totalPages)
          setTotalCount(data.totalCount)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err instanceof ApiError ? err.message : 'Unable to load transactions.')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 200)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, search, statusFilter, methodFilter])

  return (
    <div>
      <AdminPageHeader
        title="Transaction Management"
        description="Inspect payment activity across merchants and review transaction outcomes."
      />

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total transactions" value={String(summary.totalCount)} />
        <AdminMetricCard label="Successful volume" value={formatKes(summary.successfulVolume)} detail={`${summary.successfulCount} successful`} />
        <AdminMetricCard label="Pending" value={String(summary.pendingCount)} />
        <AdminMetricCard label="Failed" value={String(summary.failedCount)} detail={summary.reversedCount > 0 ? `${summary.reversedCount} reversed` : undefined} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search reference, merchant, customer or phone..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Reversed">Reversed</option>
          </select>
          <select
            value={methodFilter}
            onChange={(event) => {
              setMethodFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All methods</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Card">Card</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7}><AdminEmptyState message="Loading transactions..." /></td></tr>
              ) : transactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-semibold text-slate-900">{transaction.reference}</span>
                    <span className="mt-1 block text-xs text-slate-500">{formatAdminDate(transaction.createdAt)}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{transaction.merchantName}</td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{transaction.customerName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{transaction.customerPhone}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{transaction.method}</td>
                  <td className="px-5 py-4 font-semibold tabular-nums text-slate-900">{formatKes(transaction.amount)}</td>
                  <td className="px-5 py-4"><AdminStatusBadge status={transaction.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(transaction)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && transactions.length === 0 && (
                <tr><td colSpan={7}><AdminEmptyState message="No transactions match your filters." /></td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Showing {transactions.length} of {totalCount} matching transactions</span>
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
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Transaction details</p>
                <h2 className="mt-1 font-mono text-xl font-bold text-slate-900">{selected.reference}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100" aria-label="Close">✕</button>
            </div>
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Transaction amount</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{formatKes(selected.amount)}</p>
              <div className="mt-3"><AdminStatusBadge status={selected.status} /></div>
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Merchant</dt><dd className="mt-1 font-semibold text-slate-800">{selected.merchantName}</dd></div>
              <div><dt className="text-slate-500">Source</dt><dd className="mt-1 font-semibold text-slate-800">{selected.source}</dd></div>
              <div><dt className="text-slate-500">Customer</dt><dd className="mt-1 font-semibold text-slate-800">{selected.customerName}</dd></div>
              <div><dt className="text-slate-500">Customer phone</dt><dd className="mt-1 font-semibold text-slate-800">{selected.customerPhone}</dd></div>
              <div><dt className="text-slate-500">Payment method</dt><dd className="mt-1 font-semibold text-slate-800">{selected.method}</dd></div>
              <div><dt className="text-slate-500">Platform fee</dt><dd className="mt-1 font-semibold text-slate-800">{formatKes(selected.fee)}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Description</dt><dd className="mt-1 text-slate-800">{selected.description}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Created</dt><dd className="mt-1 font-semibold text-slate-800">{formatAdminDate(selected.createdAt)}</dd></div>
            </dl>
            <div className="mt-6 border-t border-slate-100 pt-4">
              <button onClick={() => setSelected(null)} className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Close details</button>
              <p className="mt-3 text-xs text-slate-500">Read-only record. Refunds and reversals require verified provider workflows.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
