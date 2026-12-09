import { useMemo, useState } from 'react'
import type { AdminTokenAccount, AdminTokenActivity } from '../../../types/admin/finance'
import { adminOperationsDemoService } from '../../../services/admin/adminOperationsDemoService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  formatAdminDate,
  formatKes,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminTokensPage() {
  const [accounts, setAccounts] = useState<AdminTokenAccount[]>(() => adminOperationsDemoService.getTokenAccounts())
  const [activity, setActivity] = useState<AdminTokenActivity[]>(() => adminOperationsDemoService.getTokenActivity())
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<AdminTokenAccount | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return accounts.filter((account) =>
      !term ||
      account.merchantName.toLowerCase().includes(term) ||
      account.merchantId.toLowerCase().includes(term) ||
      account.id.toLowerCase().includes(term),
    )
  }, [accounts, search])

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0)
  const totalPurchased = accounts.reduce((sum, account) => sum + account.totalPurchased, 0)
  const totalUsed = accounts.reduce((sum, account) => sum + account.totalUsed, 0)

  function adjustBalance(account: AdminTokenAccount) {
    const rawAmount = window.prompt(
      `DEMO ADJUSTMENT for ${account.merchantName}\nEnter a whole token amount. Use a positive number to grant or a negative number to deduct.`,
      '10',
    )
    if (rawAmount === null) return

    const amount = Number(rawAmount)
    if (!Number.isInteger(amount) || amount === 0) {
      window.alert('Enter a non-zero whole number.')
      return
    }

    const reason = window.prompt('Enter the reason for this adjustment:')
    if (reason === null) return
    if (!reason.trim()) {
      window.alert('An adjustment reason is required.')
      return
    }

    try {
      const updated = adminOperationsDemoService.adjustTokenBalance(account.id, amount, reason.trim())
      setAccounts(updated)
      setActivity(adminOperationsDemoService.getTokenActivity())
      setSelected(updated.find((item) => item.id === account.id) ?? null)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to adjust demo balance.')
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Token Management"
        description="Monitor prepaid token balances, purchases, usage and account adjustments."
        action={<span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">DEMO DATA</span>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total token balance" value={totalBalance.toLocaleString('en-KE')} detail="Tokens across demo accounts" />
        <AdminMetricCard label="Tokens purchased" value={totalPurchased.toLocaleString('en-KE')} />
        <AdminMetricCard label="Tokens used" value={totalUsed.toLocaleString('en-KE')} />
        <AdminMetricCard label="Indicative value" value={formatKes(totalBalance)} detail="At the demo rate of KSh 1 per token" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search merchant or token account ID..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Current balance</th>
                <th className="px-5 py-3 font-semibold">Purchased</th>
                <th className="px-5 py-3 font-semibold">Used</th>
                <th className="px-5 py-3 font-semibold">Last updated</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((account) => (
                <tr key={account.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-slate-900">{account.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{account.id} · {account.merchantId}</span>
                  </td>
                  <td className="px-5 py-4 text-lg font-bold tabular-nums text-slate-900">{account.balance.toLocaleString('en-KE')}</td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">{account.totalPurchased.toLocaleString('en-KE')}</td>
                  <td className="px-5 py-4 tabular-nums text-slate-700">{account.totalUsed.toLocaleString('en-KE')}</td>
                  <td className="px-5 py-4 text-slate-600">{formatAdminDate(account.updatedAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(account)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No token accounts match your search." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {accounts.length} token accounts
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-900">Recent token activity</h2>
          <p className="mt-1 text-xs text-slate-500">Demo purchases, usage, refunds and adjustments.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Activity</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold">Tokens</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activity.slice(0, 10).map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-medium text-slate-800">{item.merchantName}</td>
                  <td className="px-5 py-4 text-slate-700">{item.type}</td>
                  <td className="px-5 py-4 text-slate-600">{item.description}</td>
                  <td className={`px-5 py-4 font-semibold tabular-nums ${item.amount < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                    {item.amount > 0 ? '+' : ''}{item.amount}
                  </td>
                  <td className="px-5 py-4 text-slate-500">{formatAdminDate(item.createdAt)}</td>
                </tr>
              ))}
              {activity.length === 0 && (
                <tr><td colSpan={5}><AdminEmptyState message="No token activity found." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{selected.id}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.merchantName}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-5">
              <p className="text-xs text-slate-500">Current token balance</p>
              <p className="mt-1 text-4xl font-bold text-slate-900">{selected.balance.toLocaleString('en-KE')}</p>
              <p className="mt-1 text-xs text-slate-500">Indicative value: {formatKes(selected.balance)}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-slate-100 p-3">
                <p className="text-xs text-slate-500">Purchased</p>
                <p className="mt-1 text-lg font-bold text-slate-900">{selected.totalPurchased}</p>
              </div>
              <div className="rounded-lg border border-slate-100 p-3">
                <p className="text-xs text-slate-500">Used</p>
                <p className="mt-1 text-lg font-bold text-slate-900">{selected.totalUsed}</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">Last updated: {formatAdminDate(selected.updatedAt)}</p>

            <div className="mt-6 flex gap-2 border-t border-slate-100 pt-4">
              <button onClick={() => setSelected(null)} className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>
              <button onClick={() => adjustBalance(selected)} className="flex-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Adjust tokens</button>
            </div>
            <p className="mt-3 text-xs text-amber-700">Demo only. Adjustments are local simulations. Production token adjustments must be ledger-backed, permission-controlled and audited.</p>
          </div>
        </div>
      )}
    </div>
  )
}
