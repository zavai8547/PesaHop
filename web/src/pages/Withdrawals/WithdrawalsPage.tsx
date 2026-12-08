import { useMemo, useState } from 'react'
import {
  Banknote,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  Plus,
  Search,
  XCircle,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

type Withdrawal = {
  id: string
  reference: string
  amount: number
  method: 'M-Pesa' | 'Bank'
  destination: string
  accountName: string
  status: 'Pending' | 'Successful' | 'Failed'
  createdAt: string
}

const STORAGE_KEY = 'pesahop-withdrawals'

function loadWithdrawals(): Withdrawal[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) as Withdrawal[] : []
  } catch {
    return []
  }
}

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function saveWithdrawals(records: Withdrawal[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(loadWithdrawals)
  const [showForm, setShowForm] = useState(false)
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<'M-Pesa' | 'Bank'>('M-Pesa')
  const [accountName, setAccountName] = useState('')
  const [destination, setDestination] = useState('')
  const [formMessage, setFormMessage] = useState('')

  const pending = withdrawals.filter((item) => item.status === 'Pending')
  const successful = withdrawals.filter((item) => item.status === 'Successful')
  const failed = withdrawals.filter((item) => item.status === 'Failed')

  const totalRequested = withdrawals.reduce((sum, item) => sum + item.amount, 0)
  const totalPaid = successful.reduce((sum, item) => sum + item.amount, 0)

  const filteredWithdrawals = useMemo(() => {
    const term = search.toLowerCase().trim()

    return withdrawals.filter((item) => {
      const matchesSearch =
        item.reference.toLowerCase().includes(term) ||
        item.accountName.toLowerCase().includes(term) ||
        item.destination.toLowerCase().includes(term)

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [withdrawals, search, statusFilter])

  function createWithdrawal() {
    const parsedAmount = Number(amount)

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormMessage('Enter a valid withdrawal amount.')
      return
    }

    if (parsedAmount < 100) {
      setFormMessage('The minimum demo withdrawal amount is KES 100.')
      return
    }

    if (!accountName.trim() || !destination.trim()) {
      setFormMessage('Complete the account holder and destination details.')
      return
    }

    if (
      method === 'M-Pesa' &&
      !/^(?:\+254|254|0)7\d{8}$/.test(destination.replace(/[\s-]/g, ''))
    ) {
      setFormMessage('Enter a valid Kenyan mobile number.')
      return
    }

    const record: Withdrawal = {
      id: crypto.randomUUID(),
      reference: `WTH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      amount: parsedAmount,
      method,
      destination: destination.trim(),
      accountName: accountName.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }

    const updated = [record, ...withdrawals]
    setWithdrawals(updated)
    saveWithdrawals(updated)

    setAmount('')
    setAccountName('')
    setDestination('')
    setFormMessage('Demo withdrawal request created.')
    setShowForm(false)
  }

  function updateStatus(id: string, status: Withdrawal['status']) {
    const updated = withdrawals.map((item) =>
      item.id === id ? { ...item, status } : item,
    )

    setWithdrawals(updated)
    saveWithdrawals(updated)

    if (selectedWithdrawal?.id === id) {
      setSelectedWithdrawal({ ...selectedWithdrawal, status })
    }
  }

  function exportCSV() {
    const headers = [
      'Reference',
      'Amount',
      'Method',
      'Account Name',
      'Destination',
      'Status',
      'Date',
    ]

    const rows = filteredWithdrawals.map((item) => [
      item.reference,
      item.amount,
      item.method,
      item.accountName,
      item.destination,
      item.status,
      item.createdAt,
    ])

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'pesahop-withdrawals.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <SectionPage
      title="Withdrawals"
      description="Manage withdrawal requests and review payout history."
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total requested</p>
              <Banknote size={19} className="text-slate-400" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {formatKES(totalRequested)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {withdrawals.length} requests
            </p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pending</p>
              <Clock3 size={19} className="text-amber-500" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {pending.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Awaiting processing</p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Successful</p>
              <CheckCircle2 size={19} className="text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {successful.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {formatKES(totalPaid)} paid in demo
            </p>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Failed</p>
              <XCircle size={19} className="text-red-500" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {failed.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Unsuccessful requests</p>
          </div>
        </div>

        <div className="panel">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">Withdrawal management</h3>
              <p className="mt-1 text-sm text-slate-500">
                Create and track payout requests.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setShowForm(!showForm)
                setFormMessage('')
              }}
            >
              <Plus size={17} />
              New withdrawal
            </button>
          </div>

          {showForm && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h4 className="font-semibold text-slate-900">
                Create withdrawal request
              </h4>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="form-label">
                  Amount (KES)
                  <input
                    className="form-input"
                    type="number"
                    min="100"
                    step="1"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="Enter amount"
                  />
                </label>

                <label className="form-label">
                  Withdrawal method
                  <select
                    className="form-input"
                    value={method}
                    onChange={(event) => {
                      setMethod(event.target.value as 'M-Pesa' | 'Bank')
                      setDestination('')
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
                    onChange={(event) => setAccountName(event.target.value)}
                    placeholder="Full name"
                  />
                </label>

                <label className="form-label">
                  {method === 'M-Pesa' ? 'M-Pesa phone number' : 'Bank account number'}
                  <input
                    className="form-input"
                    value={destination}
                    onChange={(event) => setDestination(event.target.value)}
                    placeholder={
                      method === 'M-Pesa' ? '+254 7XX XXX XXX' : 'Account number'
                    }
                  />
                </label>
              </div>

              {formMessage && (
                <p className="mt-4 text-sm text-amber-700">{formMessage}</p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <button className="primary-button" onClick={createWithdrawal}>
                  Submit request
                </button>
                <button
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
                  onClick={() => {
                    setShowForm(false)
                    setFormMessage('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="form-input pl-10"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reference, account name or destination..."
              />
            </div>

            <select
              className="form-input lg:w-48"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Successful">Successful</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              onClick={exportCSV}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3 font-semibold">Reference</th>
                  <th className="px-3 py-3 font-semibold">Amount</th>
                  <th className="px-3 py-3 font-semibold">Method</th>
                  <th className="px-3 py-3 font-semibold">Destination</th>
                  <th className="px-3 py-3 font-semibold">Date</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredWithdrawals.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-4">
                      <span className="font-semibold text-slate-800">
                        {item.reference}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {item.accountName}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-semibold text-slate-800">
                      {formatKES(item.amount)}
                    </td>
                    <td className="px-3 py-4 text-slate-600">{item.method}</td>
                    <td className="px-3 py-4 text-slate-600">{item.destination}</td>
                    <td className="px-3 py-4 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString('en-KE')}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.status === 'Successful'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === 'Failed'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right">
                      <button
                        onClick={() => setSelectedWithdrawal(item)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                      >
                        <Eye size={15} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredWithdrawals.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-12 text-center">
                      <Banknote className="mx-auto text-slate-300" size={30} />
                      <p className="mt-3 font-semibold text-slate-700">
                        No withdrawal requests found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Create a request or adjust your search filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Showing {filteredWithdrawals.length} of {withdrawals.length} withdrawal requests.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Demo environment
          </p>
          <p className="mt-1 text-xs leading-5 text-amber-800">
            Requests and status changes are stored locally in this browser.
            Marking a request successful does not send money, contact a bank,
            or deduct funds from your wallet.
          </p>
        </div>
      </div>

      {selectedWithdrawal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Withdrawal details
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedWithdrawal.reference}
                </p>
              </div>
              <button
                onClick={() => setSelectedWithdrawal(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close details"
              >
                <XCircle size={21} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Withdrawal amount</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {formatKES(selectedWithdrawal.amount)}
                </p>
              </div>

              {[
                ['Account holder', selectedWithdrawal.accountName],
                ['Method', selectedWithdrawal.method],
                ['Destination', selectedWithdrawal.destination],
                ['Date requested', new Date(selectedWithdrawal.createdAt).toLocaleString('en-KE')],
                ['Status', selectedWithdrawal.status],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-right font-semibold text-slate-800">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {selectedWithdrawal.status === 'Pending' && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Demo status controls
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => updateStatus(selectedWithdrawal.id, 'Successful')}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Mark successful
                  </button>
                  <button
                    onClick={() => updateStatus(selectedWithdrawal.id, 'Failed')}
                    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    Mark failed
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedWithdrawal(null)}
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
