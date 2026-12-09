import { useMemo, useState } from 'react'
import type { AdminMerchant, MerchantStatus } from '../../../types/admin'
import { adminDemoService } from '../../../services/admin/adminDemoService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState<AdminMerchant[]>(() => adminDemoService.getMerchants())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<AdminMerchant | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return merchants.filter((merchant) => {
      const matchesSearch =
        !term ||
        merchant.businessName.toLowerCase().includes(term) ||
        merchant.ownerName.toLowerCase().includes(term) ||
        merchant.email.toLowerCase().includes(term) ||
        merchant.id.toLowerCase().includes(term)

      return matchesSearch && (statusFilter === 'All' || merchant.status === statusFilter)
    })
  }, [merchants, search, statusFilter])

  const activeCount = merchants.filter((merchant) => merchant.status === 'Active').length
  const pendingCount = merchants.filter((merchant) => merchant.status === 'Pending').length
  const suspendedCount = merchants.filter((merchant) => merchant.status === 'Suspended').length

  function changeStatus(merchant: AdminMerchant) {
    const nextStatus: MerchantStatus = merchant.status === 'Active' ? 'Suspended' : 'Active'
    const confirmed = window.confirm(
      `DEMO ACTION: ${nextStatus.toLowerCase()} ${merchant.businessName}?`,
    )
    if (!confirmed) return

    const updated = adminDemoService.updateMerchantStatus(merchant.id, nextStatus)
    setMerchants(updated)
    setSelected(updated.find((item) => item.id === merchant.id) ?? null)
  }

  return (
    <div>
      <AdminPageHeader
        title="Merchant Management"
        description="Review merchant accounts, monitor activity and manage account status."
        action={
          <span className="inline-flex w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
            DEMO DATA
          </span>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total merchants" value={String(merchants.length)} detail="All registered demo accounts" />
        <AdminMetricCard label="Active merchants" value={String(activeCount)} />
        <AdminMetricCard label="Pending review" value={String(pendingCount)} />
        <AdminMetricCard label="Suspended" value={String(suspendedCount)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search business, owner, email or merchant ID..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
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
                <th className="px-5 py-3 font-semibold">Volume</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((merchant) => (
                <tr key={merchant.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <button onClick={() => setSelected(merchant)} className="text-left">
                      <span className="block font-semibold text-slate-900 hover:underline">{merchant.businessName}</span>
                      <span className="mt-1 block text-xs text-slate-500">{merchant.id} · {merchant.ownerName}</span>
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
              {filtered.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No merchants match your search." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {merchants.length} merchants
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{selected.id}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.businessName}</h2>
                <p className="mt-1 text-sm text-slate-500">Merchant account details</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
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
                <p className="text-xs text-slate-500">Total volume</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{formatKes(selected.totalVolume)}</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p><span className="text-slate-500">Account owner:</span> <strong>{selected.ownerName}</strong></p>
              <p><span className="text-slate-500">Email:</span> {selected.email}</p>
              <p><span className="text-slate-500">Phone:</span> {selected.phone}</p>
              <p><span className="text-slate-500">Country:</span> {selected.country}</p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                Close
              </button>
              {selected.status !== 'Pending' && (
                <button
                  onClick={() => changeStatus(selected)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${selected.status === 'Active' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                >
                  {selected.status === 'Active' ? 'Suspend merchant' : 'Reactivate merchant'}
                </button>
              )}
              {selected.status === 'Pending' && (
                <span className="self-center text-xs text-slate-500">Verification workflow will be added in the next batch.</span>
              )}
            </div>
            <p className="mt-3 text-xs text-amber-700">Demo only. This action changes local browser data, not a real merchant account.</p>
          </div>
        </div>
      )}
    </div>
  )
}
