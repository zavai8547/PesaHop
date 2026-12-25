import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, ShieldCheck } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  adjustAdminMerchantWallet,
  fetchAdminWalletDetail,
  fetchAdminWallets,
  reconcileAdminWallet,
  updateAdminWalletStatus,
  type AdminWalletDetailDto,
  type AdminWalletDto,
  type PagedAdminWallets,
  type WalletReconciliationDto,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminWalletsPage() {
  const [data, setData] = useState<PagedAdminWallets | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState<AdminWalletDto | null>(null)
  const [detail, setDetail] = useState<AdminWalletDetailDto | null>(null)
  const [reconciliation, setReconciliation] = useState<WalletReconciliationDto | null>(null)
  const [actionError, setActionError] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  const [statusReason, setStatusReason] = useState('')
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  useEffect(() => {
    let active = true
    fetchAdminWallets({ page, pageSize: 20, search, status: statusFilter })
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load merchant wallets.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, search, statusFilter, reloadTick])

  const openWallet = (wallet: AdminWalletDto) => {
    setSelected(wallet)
    setDetail(null)
    setReconciliation(null)
    setActionError('')
    setStatusReason('')
    setAdjustAmount('')
    setAdjustReason('')
    void fetchAdminWalletDetail(wallet.merchantId)
      .then((res) => setDetail(res))
      .catch((err: unknown) =>
        setActionError(err instanceof ApiError ? err.message : 'Could not load wallet ledger.'),
      )
  }

  const handleReconcile = async () => {
    if (!selected) return
    setActionBusy(true)
    setActionError('')
    try {
      const rec = await reconcileAdminWallet(selected.merchantId)
      setReconciliation(rec)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Reconciliation check failed.')
    } finally {
      setActionBusy(false)
    }
  }

  const handleStatusChange = async (nextStatus: 'Active' | 'Frozen' | 'Restricted') => {
    if (!selected) return
    if (statusReason.trim().length < 3) {
      setActionError('Enter a reason (at least 3 characters) before changing wallet status.')
      return
    }
    setActionBusy(true)
    setActionError('')
    try {
      const updated = await updateAdminWalletStatus(selected.merchantId, nextStatus, statusReason.trim())
      setSelected(updated)
      setStatusReason('')
      setBanner(`Wallet for ${updated.merchantName} set to ${updated.status}.`)
      setReloadTick((t) => t + 1)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update wallet status.')
    } finally {
      setActionBusy(false)
    }
  }

  const handleAdjust = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected) return
    const amount = Number(adjustAmount)
    if (!Number.isFinite(amount) || amount === 0 || amount < -500_000 || amount > 500_000) {
      setActionError('Enter a non-zero amount between KES -500,000 and KES 500,000.')
      return
    }
    if (adjustReason.trim().length < 3) {
      setActionError('Enter a reason (at least 3 characters) for the adjustment.')
      return
    }

    setActionBusy(true)
    setActionError('')
    try {
      const updated = await adjustAdminMerchantWallet(selected.merchantId, {
        amount,
        reason: adjustReason.trim(),
        idempotencyKey: crypto.randomUUID(),
      })
      setSelected(updated)
      setAdjustAmount('')
      setAdjustReason('')
      setBanner(
        `Adjusted ${updated.merchantName} by ${amount > 0 ? '+' : ''}${formatKes(amount)}. New available: ${formatKes(updated.availableBalance)}.`,
      )
      setReloadTick((t) => t + 1)
      const refreshedDetail = await fetchAdminWalletDetail(updated.merchantId)
      setDetail(refreshedDetail)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to apply wallet adjustment.')
    } finally {
      setActionBusy(false)
    }
  }

  const wallets = data?.items ?? []
  const summary = data?.summary

  return (
    <div>
      <AdminPageHeader
        title="Wallet Management"
        description="Monitor ledger-backed merchant balances, reconcile against immutable entries, and control wallet status."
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
        <AdminMetricCard label="Total available balances" value={formatKes(summary?.totalAvailable ?? 0)} />
        <AdminMetricCard label="Held / pending balances" value={formatKes(summary?.totalPending ?? 0)} />
        <AdminMetricCard label="Frozen wallets" value={String(summary?.frozenCount ?? 0)} />
        <AdminMetricCard label="Restricted wallets" value={String(summary?.restrictedCount ?? 0)} />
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
              placeholder="Search merchant name or email..."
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
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Available</th>
                <th className="px-5 py-3 font-semibold">Pending Hold</th>
                <th className="px-5 py-3 font-semibold">Total Credited</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wallets.map((wallet) => (
                <tr key={wallet.merchantId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-slate-900">{wallet.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{wallet.merchantEmail}</span>
                  </td>
                  <td className="px-5 py-4 font-semibold tabular-nums text-slate-900">
                    {formatKes(wallet.availableBalance)}
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">
                    {formatKes(wallet.pendingBalance)}
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">
                    {formatKes(wallet.totalCredited)}
                  </td>
                  <td className="px-5 py-4">
                    <AdminStatusBadge status={wallet.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => openWallet(wallet)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && wallets.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <AdminEmptyState message="No wallets match your search." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {wallets.length} of {data?.totalCount ?? 0} wallets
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
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {selected.merchantEmail} · v{selected.version}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.merchantName}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {actionError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {actionError}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Available</p>
                <p className="mt-1 font-bold tabular-nums text-slate-900">{formatKes(selected.availableBalance)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Pending Hold</p>
                <p className="mt-1 font-bold tabular-nums text-slate-900">{formatKes(selected.pendingBalance)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Credited</p>
                <p className="mt-1 font-bold tabular-nums text-slate-900">{formatKes(selected.totalCredited)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Withdrawn</p>
                <p className="mt-1 font-bold tabular-nums text-slate-900">{formatKes(selected.totalWithdrawn)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Status:</span>
                <AdminStatusBadge status={selected.status} />
                <span className="text-slate-400">Updated {formatAdminDate(selected.updatedAt)}</span>
              </div>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleReconcile()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <ShieldCheck size={14} /> Run reconciliation
              </button>
            </div>

            {reconciliation && (
              <div
                className={`mt-3 rounded-xl border p-3 text-xs ${
                  reconciliation.isBalanced
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                <p className="font-semibold">
                  {reconciliation.isBalanced
                    ? `BALANCED (${reconciliation.ledgerEntryCount} immutable ledger entries verified)`
                    : 'DISCREPANCY DETECTED — STOP PAYOUTS AND INVESTIGATE'}
                </p>
                <p className="mt-1">
                  Available: Wallet {formatKes(reconciliation.recordedAvailable)} vs Ledger{' '}
                  {formatKes(reconciliation.ledgerAvailable)} (diff {formatKes(reconciliation.availableDiscrepancy)})
                </p>
                <p className="mt-0.5">
                  Pending: Wallet {formatKes(reconciliation.recordedPending)} vs Ledger{' '}
                  {formatKes(reconciliation.ledgerPending)} (diff {formatKes(reconciliation.pendingDiscrepancy)})
                </p>
              </div>
            )}

            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Wallet status control
                </h3>
                <input
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder="Mandatory reason (min 3 chars)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  {selected.status !== 'Active' && (
                    <button
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange('Active')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Activate
                    </button>
                  )}
                  {selected.status !== 'Frozen' && (
                    <button
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange('Frozen')}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Freeze
                    </button>
                  )}
                  {selected.status !== 'Restricted' && (
                    <button
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange('Restricted')}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      Restrict
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={(e) => void handleAdjust(e)} className="space-y-2 rounded-xl bg-slate-50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Audited adjustment (KES)
                </h3>
                <input
                  type="number"
                  step="0.01"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="e.g. 500 or -200"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  required
                />
                <input
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Audit reason (recorded in ledger)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  required
                />
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="w-full rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  Apply ledger adjustment
                </button>
              </form>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Recent immutable ledger entries
              </h3>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Ref</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                      <th className="px-3 py-2 text-right">Avail After</th>
                      <th className="px-3 py-2 text-right">Pending After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(detail?.recentEntries ?? []).map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-3 py-2 font-mono">{entry.reference}</td>
                        <td className="px-3 py-2">{entry.type}</td>
                        <td
                          className={`px-3 py-2 text-right font-semibold tabular-nums ${
                            entry.direction === 'Credit' ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {entry.direction === 'Credit' ? '+' : '-'}
                          {formatKes(entry.amount)}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{formatKes(entry.availableAfter)}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-500">{formatKes(entry.pendingAfter)}</td>
                      </tr>
                    ))}
                    {detail && detail.recentEntries.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                          No ledger entries yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
