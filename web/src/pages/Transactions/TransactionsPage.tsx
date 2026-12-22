import { useEffect, useState } from 'react'
import {
  ArrowDownToLine,
  ArrowUpRight,
  CreditCard,
  Eye,
  Search,
  Smartphone,
  X,
} from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { ApiError } from '../../services/api'
import { fetchTransactions } from '../../services/transactions'
import type { Transaction, TransactionSummary } from '../../types/transaction'

function formatAmount(amount: number) {
  return `KSh ${amount.toLocaleString('en-KE')}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function escapeCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`
}

const emptySummary: TransactionSummary = {
  totalCount: 0,
  successfulVolume: 0,
  successfulCount: 0,
  pendingCount: 0,
  failedCount: 0,
}

export default function TransactionsPage() {
  const [items, setItems] = useState<Transaction[]>([])
  const [summary, setSummary] = useState<TransactionSummary>(emptySummary)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [methodFilter, setMethodFilter] = useState('All')
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(() => {
      fetchTransactions({
        page,
        pageSize: 20,
        search,
        status: statusFilter,
        method: methodFilter,
      })
        .then((data) => {
          if (!active) return
          setItems(data.items)
          setSummary(data.summary)
          setTotalPages(data.totalPages)
          setTotalCount(data.totalCount)
          setLoadError('')
        })
        .catch((err) => {
          if (!active) return
          setLoadError(err instanceof ApiError ? err.message : 'Unable to load transactions.')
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

  function exportCsv() {
    const headers = [
      'Reference',
      'Customer',
      'Phone',
      'Payment Method',
      'Amount (KES)',
      'Fee (KES)',
      'Status',
      'Date',
      'Description',
      'Source',
    ]

    const rows = items.map(item => [
      item.reference,
      item.customerName,
      item.customerPhone,
      item.method,
      item.amount,
      item.fee,
      item.status,
      item.createdAt,
      item.description,
      item.source,
    ])

    const csv = [headers, ...rows]
      .map(row => row.map(value => escapeCsv(value)).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()

    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Monitor, search and review all payment activity."
        action={
          <button
            onClick={exportCsv}
            className="primary-button"
            disabled={items.length === 0}
          >
            <ArrowDownToLine size={16} /> Export CSV
          </button>
        }
      />

      {loadError && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total transactions</p>
            <ArrowUpRight size={19} className="text-emerald-700" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.totalCount}</p>
          <p className="mt-2 text-xs text-slate-400">All recorded transactions</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Successful volume</p>
            <ArrowUpRight size={19} className="text-emerald-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{formatAmount(summary.successfulVolume)}</p>
          <p className="mt-2 text-xs text-slate-400">{summary.successfulCount} successful transactions</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Smartphone size={19} className="text-amber-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.pendingCount}</p>
          <p className="mt-2 text-xs text-slate-400">Awaiting confirmation</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Failed</p>
            <CreditCard size={19} className="text-rose-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{summary.failedCount}</p>
          <p className="mt-2 text-xs text-slate-400">Unsuccessful transactions</p>
        </div>
      </div>

      <div className="panel">
        <div className="mb-5">
          <h3 className="font-bold text-slate-900">Transaction history</h3>
          <p className="mt-1 text-sm text-slate-500">
            Search and filter your payment records.
          </p>
        </div>

        <div className="mb-5 flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search reference, customer or phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={event => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Reversed">Reversed</option>
          </select>

          <select
            value={methodFilter}
            onChange={event => {
              setMethodFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All methods</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Card">Card</option>
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing {items.length} of {totalCount} matching transactions
          </p>
          {(search || statusFilter !== 'All' || methodFilter !== 'All') && (
            <button
              onClick={() => {
                setSearch('')
                setStatusFilter('All')
                setMethodFilter('All')
                setPage(1)
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">Loading transactions...</div>
        ) : items.length === 0 ? (
          <div className="py-14 text-center">
            <Search size={26} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">No transactions found</h3>
            <p className="mt-2 text-sm text-slate-500">Create a direct request or adjust your filters.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                    <th className="py-3 pr-4">Reference</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="py-3 pl-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(transaction => (
                    <tr key={transaction.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                      <td className="py-4 pr-4">
                        <p className="font-mono text-xs font-semibold text-slate-800">{transaction.reference}</p>
                        <p className="mt-1 text-xs text-slate-400">{transaction.source}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-700">{transaction.customerName}</p>
                        <p className="mt-1 text-xs text-slate-400">{transaction.customerPhone}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-2 text-slate-600">
                          {transaction.method === 'M-Pesa'
                            ? <Smartphone size={15} className="text-emerald-700" />
                            : <CreditCard size={15} className="text-slate-500" />}
                          {transaction.method}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {formatAmount(transaction.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          transaction.status === 'Successful'
                            ? 'bg-emerald-50 text-emerald-700'
                            : transaction.status === 'Failed'
                              ? 'bg-rose-50 text-rose-700'
                              : transaction.status === 'Reversed'
                                ? 'bg-slate-100 text-slate-600'
                                : 'bg-amber-50 text-amber-700'
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500">{formatDate(transaction.createdAt)}</td>
                      <td className="py-4 pl-4 text-right">
                        <button
                          onClick={() => setSelectedTransaction(transaction)}
                          title="View transaction details"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700"
                        >
                          <Eye size={17} />
                        </button>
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
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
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

      {selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Transaction details</h3>
                <p className="mt-1 text-sm text-slate-500">Full transaction information.</p>
              </div>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-sm text-slate-500">Transaction amount</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {formatAmount(selectedTransaction.amount)}
              </p>
              <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                selectedTransaction.status === 'Successful'
                  ? 'bg-emerald-100 text-emerald-700'
                  : selectedTransaction.status === 'Failed'
                    ? 'bg-rose-100 text-rose-700'
                    : selectedTransaction.status === 'Reversed'
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-amber-100 text-amber-700'
              }`}>
                {selectedTransaction.status}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {[
                ['Reference', selectedTransaction.reference],
                ['Customer', selectedTransaction.customerName],
                ['Phone number', selectedTransaction.customerPhone],
                ['Payment method', selectedTransaction.method],
                ['Fee', formatAmount(selectedTransaction.fee)],
                ['Description', selectedTransaction.description],
                ['Date', formatDate(selectedTransaction.createdAt)],
                ['Source', selectedTransaction.source],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="max-w-[65%] break-all text-right font-medium text-slate-800">{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedTransaction(null)}
              className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
