import { useMemo, useState } from 'react'
import type { AdminWallet, WalletStatus } from '../../../types/admin/finance'
import { adminOperationsDemoService } from '../../../services/admin/adminOperationsDemoService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminWalletsPage() {
  const [wallets, setWallets] = useState<AdminWallet[]>(() => adminOperationsDemoService.getWallets())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<AdminWallet | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return wallets.filter((wallet) => {
      const matchesSearch =
        !term ||
        wallet.merchantName.toLowerCase().includes(term) ||
        wallet.merchantId.toLowerCase().includes(term) ||
        wallet.id.toLowerCase().includes(term)

      return matchesSearch && (statusFilter === 'All' || wallet.status === statusFilter)
    })
  }, [wallets, search, statusFilter])

  const totalAvailable = wallets.reduce((sum, wallet) => sum + wallet.availableBalance, 0)
  const totalPending = wallets.reduce((sum, wallet) => sum + wallet.pendingBalance, 0)
  const frozenCount = wallets.filter((wallet) => wallet.status === 'Frozen').length
  const restrictedCount = wallets.filter((wallet) => wallet.status === 'Restricted').length

  function toggleWalletStatus(wallet: AdminWallet) {
    const nextStatus: WalletStatus = wallet.status === 'Active' ? 'Frozen' : 'Active'
    const confirmed = window.confirm(
      `DEMO ACTION: Set ${wallet.merchantName}'s wallet to ${nextStatus}?`,
    )
    if (!confirmed) return

    const updated = adminOperationsDemoService.updateWalletStatus(wallet.id, nextStatus)
    setWallets(updated)
    setSelected(updated.find((item) => item.id === wallet.id) ?? null)
  }

  return (
    <div>
      <AdminPageHeader
        title="Wallet Management"
        description="Monitor merchant wallet balances and review wallet account status."
        action={<span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">DEMO DATA</span>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total available balances" value={formatKes(totalAvailable)} />
        <AdminMetricCard label="Pending balances" value={formatKes(totalPending)} />
        <AdminMetricCard label="Frozen wallets" value={String(frozenCount)} />
        <AdminMetricCard label="Restricted wallets" value={String(restrictedCount)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search merchant or wallet ID..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All wallet statuses</option>
            <option value="Active">Active</option>
            <option value="Frozen">Frozen</option>
            <option value="Restricted">Restricted</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Wallet</th>
                <th className="px-5 py-3 font-semibold">Available</th>
                <th className="px-5 py-3 font-semibold">Pending</th>
                <th className="px-5 py-3 font-semibold">Total received</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((wallet) => (
                <tr key={wallet.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-slate-900">{wallet.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{wallet.id} · {wallet.merchantId}</span>
                  </td>
                  <td className="px-5 py-4 font-semibold tabular-nums text-slate-900">{formatKes(wallet.availableBalance)}</td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">{formatKes(wallet.pendingBalance)}</td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">{formatKes(wallet.totalReceived)}</td>
                  <td className="px-5 py-4"><AdminStatusBadge status={wallet.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(wallet)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      View wallet
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No wallets match your search." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {wallets.length} wallets
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{selected.id}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.merchantName}</h2>
                <p className="mt-1 text-sm text-slate-500">Merchant wallet details</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Available balance</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{formatKes(selected.availableBalance)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Pending balance</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{formatKes(selected.pendingBalance)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Total received</p>
                <p className="mt-1 font-bold text-slate-900">{formatKes(selected.totalReceived)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Total withdrawn</p>
                <p className="mt-1 font-bold text-slate-900">{formatKes(selected.totalWithdrawn)}</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p><span className="text-slate-500">Merchant ID:</span> <strong>{selected.merchantId}</strong></p>
              <p><span className="text-slate-500">Currency:</span> <strong>{selected.currency}</strong></p>
              <p><span className="text-slate-500">Last updated:</span> {formatAdminDate(selected.updatedAt)}</p>
              <p className="flex items-center gap-2"><span className="text-slate-500">Status:</span><AdminStatusBadge status={selected.status} /></p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>
              {selected.status !== 'Restricted' && (
                <button
                  onClick={() => toggleWalletStatus(selected)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${selected.status === 'Active' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                >
                  {selected.status === 'Active' ? 'Freeze wallet' : 'Unfreeze wallet'}
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-amber-700">Demo only. Wallet status changes are local browser simulations and do not affect real balances or payout eligibility.</p>
          </div>
        </div>
      )}
    </div>
  )
}
