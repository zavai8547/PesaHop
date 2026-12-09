import { useMemo, useState } from 'react'
import type { AdminWithdrawal, WithdrawalStatus } from '../../../types/admin'
import { adminDemoService } from '../../../services/admin/adminDemoService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>(() => adminDemoService.getWithdrawals())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<AdminWithdrawal | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return withdrawals.filter((withdrawal) => {
      const matchesSearch =
        !term ||
        withdrawal.reference.toLowerCase().includes(term) ||
        withdrawal.merchantName.toLowerCase().includes(term) ||
        withdrawal.accountName.toLowerCase().includes(term) ||
        withdrawal.destination.toLowerCase().includes(term)

      return matchesSearch && (statusFilter === 'All' || withdrawal.status === statusFilter)
    })
  }, [withdrawals, search, statusFilter])

  const pending = withdrawals.filter((item) => item.status === 'Pending')
  const pendingAmount = pending.reduce((sum, item) => sum + item.amount, 0)
  const approved = withdrawals.filter((item) => item.status === 'Approved' || item.status === 'Paid')

  function reviewWithdrawal(withdrawal: AdminWithdrawal, status: WithdrawalStatus) {
    if (withdrawal.status !== 'Pending') return

    const note = window.prompt(
      `DEMO ACTION: ${status.toLowerCase()} ${withdrawal.reference}. Enter a review note:`,
      status === 'Approved' ? 'Reviewed in demo environment' : 'Additional review required',
    )

    if (note === null) return
    if (!note.trim()) {
      window.alert('Please enter a review note.')
      return
    }

    const updated = adminDemoService.updateWithdrawalStatus(withdrawal.id, status, note.trim())
    setWithdrawals(updated)
    setSelected(updated.find((item) => item.id === withdrawal.id) ?? null)
  }

  return (
    <div>
      <AdminPageHeader
        title="Withdrawal Management"
        description="Review merchant payout requests and track their processing status."
        action={<span className="inline-flex w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">DEMO DATA</span>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total requests" value={String(withdrawals.length)} />
        <AdminMetricCard label="Awaiting review" value={String(pending.length)} detail="Requests with pending status" />
        <AdminMetricCard label="Pending amount" value={formatKes(pendingAmount)} />
        <AdminMetricCard label="Approved / paid" value={String(approved.length)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, merchant or destination..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Processing">Processing</option>
            <option value="Paid">Paid</option>
            <option value="Rejected">Rejected</option>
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
              {filtered.map((withdrawal) => (
                <tr key={withdrawal.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-900">{withdrawal.reference}</span>
                    <span className="mt-1 block text-xs text-slate-500">{formatAdminDate(withdrawal.requestedAt)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{withdrawal.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{withdrawal.merchantId}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{withdrawal.destination}</span>
                    <span className="mt-1 block text-xs text-slate-500">{withdrawal.method} · {withdrawal.accountName}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block font-semibold tabular-nums text-slate-900">{formatKes(withdrawal.amount)}</span>
                    <span className="mt-1 block text-xs text-slate-500">Net: {formatKes(withdrawal.netAmount)}</span>
                  </td>
                  <td className="px-5 py-4"><AdminStatusBadge status={withdrawal.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(withdrawal)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      Review
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No withdrawal requests match your filters." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {withdrawals.length} requests
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Withdrawal review</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.reference}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Requested amount</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{formatKes(selected.amount)}</p>
              <div className="mt-3"><AdminStatusBadge status={selected.status} /></div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-500">Merchant</dt><dd className="mt-1 font-semibold text-slate-800">{selected.merchantName}</dd></div>
              <div><dt className="text-slate-500">Merchant ID</dt><dd className="mt-1 font-semibold text-slate-800">{selected.merchantId}</dd></div>
              <div><dt className="text-slate-500">Payout method</dt><dd className="mt-1 font-semibold text-slate-800">{selected.method}</dd></div>
              <div><dt className="text-slate-500">Account name</dt><dd className="mt-1 font-semibold text-slate-800">{selected.accountName}</dd></div>
              <div className="col-span-2"><dt className="text-slate-500">Destination</dt><dd className="mt-1 font-semibold text-slate-800">{selected.destination}</dd></div>
              <div><dt className="text-slate-500">Processing fee</dt><dd className="mt-1 font-semibold text-slate-800">{formatKes(selected.fee)}</dd></div>
              <div><dt className="text-slate-500">Net payout</dt><dd className="mt-1 font-semibold text-slate-800">{formatKes(selected.netAmount)}</dd></div>
              <div className="col-span-2"><dt className="text-slate-500">Requested</dt><dd className="mt-1 font-semibold text-slate-800">{formatAdminDate(selected.requestedAt)}</dd></div>
              {selected.reviewedAt && (
                <div className="col-span-2"><dt className="text-slate-500">Reviewed</dt><dd className="mt-1 font-semibold text-slate-800">{formatAdminDate(selected.reviewedAt)}</dd></div>
              )}
              {selected.reviewNote && (
                <div className="col-span-2"><dt className="text-slate-500">Review note</dt><dd className="mt-1 text-slate-800">{selected.reviewNote}</dd></div>
              )}
            </dl>

            {selected.status === 'Pending' ? (
              <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button onClick={() => reviewWithdrawal(selected, 'Rejected')} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                  Reject request
                </button>
                <button onClick={() => reviewWithdrawal(selected, 'Approved')} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                  Approve request
                </button>
              </div>
            ) : (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-500">This request has already been reviewed in the demo environment.</p>
                <button onClick={() => setSelected(null)} className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Close</button>
              </div>
            )}
            <p className="mt-3 text-xs text-amber-700">Demo only. Approval does not initiate a payout or transfer funds. Real payout execution requires backend authorization, ledger controls and provider confirmation.</p>
          </div>
        </div>
      )}
    </div>
  )
}
