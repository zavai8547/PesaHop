import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  adjustAdminMerchantTokens,
  fetchAdminTokenAccounts,
  fetchAdminTokenActivity,
  type AdminTokenAccountDto,
  type PagedAdminTokenAccounts,
  type PagedAdminTokenActivity,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

function formatEntryType(type: string) {
  return type === 'WelcomeBonus' ? 'Welcome Bonus' : type
}

function entryBadgeClass(type: string) {
  switch (type) {
    case 'WelcomeBonus':
      return 'bg-violet-50 text-violet-700'
    case 'Purchase':
      return 'bg-emerald-50 text-emerald-700'
    case 'Refund':
      return 'bg-blue-50 text-blue-700'
    case 'Adjustment':
      return 'bg-amber-50 text-amber-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

export default function AdminTokensPage() {
  const [accountsData, setAccountsData] = useState<PagedAdminTokenAccounts | null>(null)
  const [activityData, setActivityData] = useState<PagedAdminTokenActivity | null>(null)
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [loadingActivity, setLoadingActivity] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState('')

  const [accountSearchInput, setAccountSearchInput] = useState('')
  const [accountSearch, setAccountSearch] = useState('')
  const [accountsPage, setAccountsPage] = useState(1)

  const [activitySearchInput, setActivitySearchInput] = useState('')
  const [activitySearch, setActivitySearch] = useState('')
  const [activityType, setActivityType] = useState('All')
  const [activityPage, setActivityPage] = useState(1)

  const [reloadTick, setReloadTick] = useState(0)

  const [selected, setSelected] = useState<AdminTokenAccountDto | null>(null)
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [adjustError, setAdjustError] = useState('')
  const [adjusting, setAdjusting] = useState(false)

  useEffect(() => {
    let active = true
    fetchAdminTokenAccounts({
      page: accountsPage,
      pageSize: 20,
      search: accountSearch,
    })
      .then((data) => {
        if (!active) return
        setAccountsData(data)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Failed to load merchant token accounts.')
      })
      .finally(() => {
        if (!active) return
        setLoadingAccounts(false)
      })

    return () => {
      active = false
    }
  }, [accountsPage, accountSearch, reloadTick])

  useEffect(() => {
    let active = true
    fetchAdminTokenActivity({
      page: activityPage,
      pageSize: 20,
      search: activitySearch,
      type: activityType,
    })
      .then((data) => {
        if (!active) return
        setActivityData(data)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Failed to load token ledger activity.')
      })
      .finally(() => {
        if (!active) return
        setLoadingActivity(false)
      })

    return () => {
      active = false
    }
  }, [activityPage, activitySearch, activityType, reloadTick])

  const openManage = (account: AdminTokenAccountDto) => {
    setSelected(account)
    setAdjustAmount('')
    setAdjustReason('')
    setAdjustError('')
  }

  const handleAdjustSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected) return

    const amount = Number(adjustAmount)
    if (!Number.isInteger(amount) || amount === 0 || amount < -100_000 || amount > 100_000) {
      setAdjustError('Enter a non-zero whole number between -100,000 and 100,000.')
      return
    }

    const reason = adjustReason.trim()
    if (reason.length < 3) {
      setAdjustError('Reason must be at least 3 characters.')
      return
    }

    setAdjusting(true)
    setAdjustError('')
    try {
      const updated = await adjustAdminMerchantTokens(selected.merchantId, {
        amount,
        reason,
        idempotencyKey: crypto.randomUUID(),
      })
      setSelected(updated)
      setAdjustAmount('')
      setAdjustReason('')
      setBanner(
        `Adjusted ${updated.merchantName} by ${amount > 0 ? `+${amount}` : amount} tokens. New balance: ${updated.balance.toLocaleString('en-KE')}.`,
      )
      setActivityPage(1)
      setReloadTick((t) => t + 1)
    } catch (err) {
      setAdjustError(err instanceof ApiError ? err.message : 'Unable to apply token adjustment.')
    } finally {
      setAdjusting(false)
    }
  }

  const accounts = accountsData?.items ?? []
  const summary = accountsData?.summary
  const activities = activityData?.items ?? []

  return (
    <div>
      <AdminPageHeader
        title="Token Management"
        description="Monitor merchant token balances, welcome bonuses, usage, and adjustments."
        action={
          <button
            onClick={() => {
              setLoadingAccounts(true)
              setLoadingActivity(true)
              setReloadTick((t) => t + 1)
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={13} />
            Refresh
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
        <AdminMetricCard
          label="Total token balance"
          value={(summary?.totalBalance ?? 0).toLocaleString('en-KE')}
          detail={`Across ${(summary?.totalAccounts ?? 0).toLocaleString('en-KE')} accounts · ${formatKes(summary?.totalBalance ?? 0)}`}
        />
        <AdminMetricCard
          label="Welcome bonuses awarded"
          value={(summary?.totalAwarded ?? 0).toLocaleString('en-KE')}
          detail="2 free tokens per new merchant"
        />
        <AdminMetricCard
          label="Tokens purchased"
          value={(summary?.totalPurchased ?? 0).toLocaleString('en-KE')}
        />
        <AdminMetricCard
          label="Tokens consumed"
          value={(summary?.totalConsumed ?? 0).toLocaleString('en-KE')}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setAccountsPage(1)
            setAccountSearch(accountSearchInput.trim())
          }}
          className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"
        >
          <input
            value={accountSearchInput}
            onChange={(event) => setAccountSearchInput(event.target.value)}
            placeholder="Search merchant name or email..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Balance</th>
                <th className="px-5 py-3 font-semibold">Welcome Bonus</th>
                <th className="px-5 py-3 font-semibold">Purchased</th>
                <th className="px-5 py-3 font-semibold">Consumed</th>
                <th className="px-5 py-3 font-semibold">Last updated</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((account) => (
                <tr key={account.merchantId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-slate-900">
                      {account.merchantName}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {account.merchantEmail}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-lg font-bold tabular-nums text-slate-900">
                    {account.balance.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 font-semibold tabular-nums text-violet-700">
                    {account.totalAwarded.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">
                    {account.totalPurchased.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">
                    {account.totalConsumed.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {formatAdminDate(account.updatedAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => openManage(account)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {!loadingAccounts && accounts.length === 0 && !error && (
                <tr>
                  <td colSpan={7}>
                    <AdminEmptyState
                      message={
                        accountSearch
                          ? 'No merchant token accounts match your search.'
                          : 'No merchant token accounts found yet.'
                      }
                    />
                  </td>
                </tr>
              )}
              {loadingAccounts && accounts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading token accounts...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {accounts.length} of {(accountsData?.totalCount ?? 0).toLocaleString('en-KE')} accounts
            {accountsData && accountsData.totalPages > 0
              ? ` · Page ${accountsData.page} of ${accountsData.totalPages}`
              : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={accountsPage <= 1 || loadingAccounts}
              onClick={() => setAccountsPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={13} />
              Prev
            </button>
            <button
              disabled={accountsPage >= (accountsData?.totalPages ?? 0) || loadingAccounts}
              onClick={() => setAccountsPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Token ledger activity</h2>
            <p className="mt-1 text-xs text-slate-500">
              Immutable ledger of welcome bonuses, purchases, usage, refunds, and admin adjustments.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setActivityPage(1)
                setActivitySearch(activitySearchInput.trim())
              }}
              className="flex gap-2"
            >
              <input
                value={activitySearchInput}
                onChange={(event) => setActivitySearchInput(event.target.value)}
                placeholder="Search merchant, ref, reason..."
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-slate-400"
              />
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Filter
              </button>
            </form>
            <select
              value={activityType}
              onChange={(event) => {
                setActivityPage(1)
                setActivityType(event.target.value)
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-slate-400"
            >
              <option value="All">All types</option>
              <option value="WelcomeBonus">Welcome Bonus</option>
              <option value="Purchase">Purchase</option>
              <option value="Usage">Usage</option>
              <option value="Refund">Refund</option>
              <option value="Adjustment">Adjustment</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Activity</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 text-right font-semibold">Tokens</th>
                <th className="px-5 py-3 text-right font-semibold">Balance After</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {item.merchantName}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-600">
                    {item.reference}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${entryBadgeClass(item.type)}`}
                    >
                      {formatEntryType(item.type)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{item.description}</td>
                  <td
                    className={`px-5 py-4 text-right font-semibold tabular-nums ${
                      item.amount < 0 ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {item.amount > 0 ? '+' : ''}
                    {item.amount.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums text-slate-700">
                    {item.balanceAfter.toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {formatAdminDate(item.createdAt)}
                  </td>
                </tr>
              ))}
              {!loadingActivity && activities.length === 0 && !error && (
                <tr>
                  <td colSpan={7}>
                    <AdminEmptyState
                      message={
                        activitySearch || activityType !== 'All'
                          ? 'No token activity matches your filters.'
                          : 'No token activity yet.'
                      }
                    />
                  </td>
                </tr>
              )}
              {loadingActivity && activities.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading token activity...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {activities.length} of {(activityData?.totalCount ?? 0).toLocaleString('en-KE')} entries
            {activityData && activityData.totalPages > 0
              ? ` · Page ${activityData.page} of ${activityData.totalPages}`
              : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={activityPage <= 1 || loadingActivity}
              onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={13} />
              Prev
            </button>
            <button
              disabled={activityPage >= (activityData?.totalPages ?? 0) || loadingActivity}
              onClick={() => setActivityPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={13} />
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
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {selected.merchantEmail}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selected.merchantName}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-5">
              <p className="text-xs text-slate-500">Current token balance</p>
              <p className="mt-1 text-4xl font-bold text-slate-900">
                {selected.balance.toLocaleString('en-KE')}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Indicative value: {formatKes(selected.balance)}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-lg border border-slate-100 p-3">
                <p className="text-xs text-slate-500">Bonus</p>
                <p className="mt-1 text-lg font-bold text-violet-700">
                  {selected.totalAwarded.toLocaleString('en-KE')}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 p-3">
                <p className="text-xs text-slate-500">Purchased</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {selected.totalPurchased.toLocaleString('en-KE')}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 p-3">
                <p className="text-xs text-slate-500">Consumed</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {selected.totalConsumed.toLocaleString('en-KE')}
                </p>
              </div>
            </div>

            <form onSubmit={(event) => void handleAdjustSubmit(event)} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">Adjust token balance</h3>

              {adjustError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {adjustError}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Token delta (positive to credit, negative to deduct)
                </label>
                <input
                  type="number"
                  step="1"
                  value={adjustAmount}
                  onChange={(event) => setAdjustAmount(event.target.value)}
                  placeholder="e.g. 25 or -5"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Reason (recorded in ledger)
                </label>
                <textarea
                  rows={2}
                  maxLength={200}
                  value={adjustReason}
                  onChange={(event) => setAdjustReason(event.target.value)}
                  placeholder="Explain why this adjustment is being made..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="flex-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {adjusting ? 'Applying...' : 'Apply adjustment'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Adjustments are recorded in the account history and require a reason.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
