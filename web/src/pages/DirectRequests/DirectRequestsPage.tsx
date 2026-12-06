import { useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Clock3,
  Plus,
  Smartphone,
  X,
  XCircle,
} from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import {
  createDirectRequest,
  getDirectRequests,
  updateDirectRequestStatus,
} from '../../services/directRequests'
import type { DirectRequest } from '../../types/directRequest'

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatAmount(value: number) {
  return `KSh ${value.toLocaleString('en-KE')}`
}

export default function DirectRequestsPage() {
  const [requests, setRequests] = useState<DirectRequest[]>(() => getDirectRequests())
  const [showModal, setShowModal] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const pendingCount = requests.filter(request => request.status === 'Pending').length
  const successfulCount = requests.filter(request => request.status === 'Successful').length
  const failedCount = requests.filter(request => request.status === 'Failed').length

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    const numericAmount = Number(amount)
    const normalizedPhone = phoneNumber.replace(/[\s-]/g, '')

    if (!/^(?:\+254|254|0)7\d{8}$/.test(normalizedPhone)) {
      setError('Enter a valid Kenyan mobile number, e.g. 0712345678.')
      return
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 250000) {
      setError('Enter an amount between KSh 1 and KSh 250,000.')
      return
    }

    createDirectRequest({
      customerName: customerName.trim() || 'Customer',
      phoneNumber: normalizedPhone,
      amount: numericAmount,
      description: description.trim() || 'Payment request',
    })

    setRequests(getDirectRequests())
    setCustomerName('')
    setPhoneNumber('')
    setAmount('')
    setDescription('')
    setShowModal(false)
    setNotice('Demo STK Push request created. No M-Pesa prompt was sent.')
  }

  function handleStatusChange(id: string, status: DirectRequest['status']) {
    updateDirectRequestStatus(id, status)
    setRequests(getDirectRequests())
  }

  return (
    <>
      <PageHeader
        title="Direct Requests"
        description="Request payments directly from customers through M-Pesa STK Push."
        action={
          <button className="primary-button" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New payment request
          </button>
        }
      />

      {notice && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total requests</p>
            <Activity className="text-emerald-700" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{requests.length}</p>
          <p className="mt-2 text-xs text-slate-400">All created requests</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <Clock3 className="text-amber-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{pendingCount}</p>
          <p className="mt-2 text-xs text-slate-400">Awaiting customer payment</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Successful</p>
            <CheckCircle2 className="text-emerald-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{successfulCount}</p>
          <p className="mt-2 text-xs text-slate-400">Marked successful in demo</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Failed</p>
            <XCircle className="text-rose-600" size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-slate-900">{failedCount}</p>
          <p className="mt-2 text-xs text-slate-400">Marked failed in demo</p>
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
            {requests.length} requests
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
              <Smartphone size={26} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">No payment requests yet</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Create a request to see it appear here. Customers will eventually receive an M-Pesa payment prompt.
            </p>
            <button className="primary-button mt-5" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New payment request
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="py-3 pr-4">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="py-3 pl-4 text-right">Demo actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request.id} className="border-b border-slate-50">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-800">{request.customerName}</p>
                      <p className="mt-1 text-xs text-slate-400">{request.phoneNumber}</p>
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
                              onClick={() => handleStatusChange(request.id, 'Successful')}
                              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                              title="Simulate successful payment"
                            >
                              Success
                            </button>
                            <button
                              onClick={() => handleStatusChange(request.id, 'Failed')}
                              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                              title="Simulate failed payment"
                            >
                              Fail
                            </button>
                          </>
                        )}
                        {request.status !== 'Pending' && (
                          <button
                            onClick={() => handleStatusChange(request.id, 'Pending')}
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
                  Kenyan mobile number beginning with 07 or +254.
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
                Demo mode: creating this request will not send an actual M-Pesa prompt or charge the customer.
              </div>

              {error && <p className="text-sm text-rose-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Create demo request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
