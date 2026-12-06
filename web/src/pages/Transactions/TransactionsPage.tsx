import { useMemo, useState } from 'react'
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
import { transactions as sampleTransactions } from '../../data/dashboard'
import { getDirectRequests } from '../../services/directRequests'

type TransactionStatus = 'Successful' | 'Pending' | 'Failed'
type PaymentMethod = 'M-Pesa' | 'Card'

interface Transaction {
  id: string
  customer: string
  phone: string
  method: PaymentMethod
  amount: number
  status: TransactionStatus
  date: string
  description: string
  source: string
}

const seedTransactions: Transaction[] = sampleTransactions.map((item) => ({
  id: item.id,
  customer: item.name,
  phone: 'Not available',
  method: item.method as PaymentMethod,
  amount: item.amount,
  status: item.status as TransactionStatus,
  date: item.date,
  description: 'Payment received',
  source: 'Sample transaction',
}))

function getTransactions(): Transaction[] {
  const directRequests: Transaction[] = getDirectRequests().map(request => ({
    id: request.id,
    customer: request.customerName,
    phone: request.phoneNumber,
    method: 'M-Pesa',
    amount: request.amount,
    status: request.status,
    date: new Date(request.createdAt).toLocaleString('en-KE'),
    description: request.description,
    source: 'Direct request',
  }))

  return [...directRequests, ...seedTransactions]
}

function formatAmount(amount: number) {
  return `KSh ${amount.toLocaleString('en-KE')}`
}

function escapeCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`
}

export default function TransactionsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [methodFilter, setMethodFilter] = useState('All')
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  const allTransactions = useMemo(() => getTransactions(), [])

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return allTransactions.filter(transaction => {
      const matchesSearch =
        !query ||
        transaction.id.toLowerCase().includes(query) ||
        transaction.customer.toLowerCase().includes(query) ||
        transaction.phone.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'All' || transaction.status === statusFilter

      const matchesMethod =
        methodFilter === 'All' || transaction.method === methodFilter

      return matchesSearch && matchesStatus && matchesMethod
    })
  }, [allTransactions, search, statusFilter, methodFilter])

  const successfulTransactions = allTransactions.filter(item => item.status === 'Successful')
  const pendingTransactions = allTransactions.filter(item => item.status === 'Pending')
  const totalSuccessful = successfulTransactions.reduce((sum, item) => sum + item.amount, 0)

  function exportCsv() {
    const headers = [
      'Transaction ID',
      'Customer',
      'Phone',
      'Payment Method',
      'Amount (KES)',
      'Status',
      'Date',
      'Description',
      'Source',
    ]

    const rows = filteredTransactions.map(item => [
      item.id,
      item.customer,
      item.phone,
      item.method,
      item.amount,
      item.status,
      item.date,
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
            disabled={filteredTransactions.length === 0}
          >
            <ArrowDownToLine size={16} /> Export CSV
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total transactions</p>
            <ArrowUpRight size={19} className="text-emerald-700" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{allTransactions.length}</p>
          <p className="mt-2 text-xs text-slate-400">All recorded transactions</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Successful volume</p>
            <ArrowUpRight size={19} className="text-emerald-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{formatAmount(totalSuccessful)}</p>
          <p className="mt-2 text-xs text-slate-400">{successfulTransactions.length} successful transactions</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Smartphone size={19} className="text-amber-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{pendingTransactions.length}</p>
          <p className="mt-2 text-xs text-slate-400">Awaiting confirmation</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Failed</p>
            <CreditCard size={19} className="text-rose-600" />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">
            {allTransactions.filter(item => item.status === 'Failed').length}
          </p>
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
              onChange={event => setSearch(event.target.value)}
              placeholder="Search transaction ID, customer or phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={methodFilter}
            onChange={event => setMethodFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="All">All methods</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Card">Card</option>
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing {filteredTransactions.length} of {allTransactions.length} transactions
          </p>
          {(search || statusFilter !== 'All' || methodFilter !== 'All') && (
            <button
              onClick={() => {
                setSearch('')
                setStatusFilter('All')
                setMethodFilter('All')
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-14 text-center">
            <Search size={26} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">No transactions found</h3>
            <p className="mt-2 text-sm text-slate-500">Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="py-3 pr-4">Transaction</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="py-3 pl-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map(transaction => (
                  <tr key={transaction.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-800">{transaction.id.slice(0, 12)}</p>
                      <p className="mt-1 text-xs text-slate-400">{transaction.source}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-700">{transaction.customer}</p>
                      <p className="mt-1 text-xs text-slate-400">{transaction.phone}</p>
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
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">{transaction.date}</td>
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
                    : 'bg-amber-100 text-amber-700'
              }`}>
                {selectedTransaction.status}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {[
                ['Transaction ID', selectedTransaction.id],
                ['Customer', selectedTransaction.customer],
                ['Phone number', selectedTransaction.phone],
                ['Payment method', selectedTransaction.method],
                ['Description', selectedTransaction.description],
                ['Date', selectedTransaction.date],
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

