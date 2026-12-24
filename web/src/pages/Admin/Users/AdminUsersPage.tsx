import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Search, Shield, UserPlus, Users, UserX } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { ApiError } from '../../../services/api'
import {
  createAdminUser,
  fetchAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
  type AdminUserDto,
  type AdminUserRole,
  type AdminUsersSummaryDto,
} from '../../../services/admin/adminApiService'
import { formatAdminDate } from '../../../components/admin/ui/AdminPrimitives'

const roles: AdminUserRole[] = [
  'SuperAdmin',
  'Admin',
  'FinanceAdmin',
  'SupportAdmin',
  'ComplianceAdmin',
  'TechnicalAdmin',
]

const roleLabels: Record<AdminUserRole, string> = {
  SuperAdmin: 'Super Admin',
  Admin: 'Admin',
  FinanceAdmin: 'Finance Admin',
  SupportAdmin: 'Support Admin',
  ComplianceAdmin: 'Compliance Admin',
  TechnicalAdmin: 'Technical Admin',
}

const roleDescriptions: Record<AdminUserRole, string> = {
  SuperAdmin: 'Full platform administration. Restrict to the smallest number of trusted people.',
  Admin: 'General platform administration, merchant moderation and platform settings.',
  FinanceAdmin: 'Financial operations, withdrawals, wallet reviews and reconciliation workflows.',
  SupportAdmin: 'Merchant support tickets, customer replies and account assistance.',
  ComplianceAdmin: 'Verification reviews, merchant status moderation and compliance cases.',
  TechnicalAdmin: 'Technical configuration, provider monitoring and system diagnostics.',
}

const emptySummary: AdminUsersSummaryDto = {
  totalCount: 0,
  activeCount: 0,
  suspendedCount: 0,
  superAdminCount: 0,
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()

  const [users, setUsers] = useState<AdminUserDto[]>([])
  const [summary, setSummary] = useState<AdminUsersSummaryDto>(emptySummary)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showCreate, setShowCreate] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [role, setRole] = useState<AdminUserRole>('SupportAdmin')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      const data = await fetchAdminUsers({
        page,
        pageSize: 20,
        search,
        role: roleFilter,
        status: statusFilter,
      })
      setUsers(data.items)
      setSummary(data.summary)
      setTotalPages(data.totalPages)
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load administrators.')
    } finally {
      setLoading(false)
    }
  }, [page, search, roleFilter, statusFilter])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      fetchAdminUsers({
        page,
        pageSize: 20,
        search,
        role: roleFilter,
        status: statusFilter,
      })
        .then((data) => {
          if (!active) return
          setUsers(data.items)
          setSummary(data.summary)
          setTotalPages(data.totalPages)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err instanceof ApiError ? err.message : 'Unable to load administrators.')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 200)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, search, roleFilter, statusFilter])

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')

    const compactPhone = phoneNumber.trim().replace(/[\s-]/g, '')
    if (!/^(?:\+254|254|0)[17]\d{8}$/.test(compactPhone)) {
      setError('Enter a valid Kenyan mobile number, e.g. 0712345678.')
      return
    }
    if (password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be at least 12 characters with uppercase, lowercase, and a number.')
      return
    }

    setCreating(true)
    try {
      const created = await createAdminUser({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: compactPhone,
        role,
        password,
      })
      setFullName('')
      setEmail('')
      setPhoneNumber('')
      setPassword('')
      setRole('SupportAdmin')
      setShowCreate(false)
      setMessage(`Administrator ${created.email} created with role ${roleLabels[created.role as AdminUserRole] ?? created.role}.`)
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create administrator.')
    } finally {
      setCreating(false)
    }
  }

  async function handleRoleChange(target: AdminUserDto, nextRole: AdminUserRole) {
    if (nextRole === target.role) return
    if (!window.confirm(`Change ${target.email} role to ${roleLabels[nextRole]}?`)) return

    setError('')
    setMessage('')
    setBusyId(target.id)
    try {
      const updated = await updateAdminUserRole(target.id, nextRole)
      setMessage(`${updated.email} role updated to ${roleLabels[updated.role as AdminUserRole] ?? updated.role}.`)
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update role.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleStatusToggle(target: AdminUserDto) {
    const nextStatus = target.status === 'Suspended' ? 'Active' : 'Suspended'
    if (!window.confirm(`${nextStatus === 'Suspended' ? 'Suspend' : 'Reactivate'} ${target.email}?`)) return

    setError('')
    setMessage('')
    setBusyId(target.id)
    try {
      const updated = await updateAdminUserStatus(target.id, nextStatus)
      setMessage(`${updated.email} is now ${updated.status}.`)
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update status.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin users &amp; roles</h1>
          <p className="mt-1 text-sm text-slate-500">Manage internal administrator accounts, permissions and access status.</p>
        </div>
        <button
          type="button"
          onClick={() => { setShowCreate((v) => !v); setError(''); setMessage('') }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1D35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#122947]"
        >
          <UserPlus size={16} /> Add admin
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Create administrator account</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Full name</span>
              <input required minLength={2} maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Email address</span>
              <input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Mobile number</span>
              <input required type="tel" placeholder="0712345678" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value as AdminUserRole)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Temporary password</span>
              <input required type="password" minLength={12} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 12 chars, upper, lower, and number" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={creating} className="rounded-lg bg-[#0B1D35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {creating ? 'Creating...' : 'Create administrator'}
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Users size={20} className="text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Total administrators</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.totalCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Shield size={20} className="text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Active accounts</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <UserX size={20} className="text-red-500" />
          <p className="mt-3 text-sm text-slate-500">Suspended</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.suspendedCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Shield size={20} className="text-[#B18A43]" />
          <p className="mt-3 text-sm text-slate-500">Super Admins</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.superAdminCount}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search admins by name, email or phone..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="All">All roles</option>
          {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Administrator</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Last login</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">Loading administrators...</td></tr>
              ) : users.map((admin) => {
                const isSelf = currentUser?.id === admin.id
                return (
                  <tr key={admin.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {admin.fullName} {isSelf && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">You</span>}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{admin.email}</p>
                      <p className="text-xs text-slate-400">{admin.phoneNumber}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={admin.role}
                        disabled={isSelf || busyId === admin.id}
                        onChange={(e) => void handleRoleChange(admin, e.target.value as AdminUserRole)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs disabled:bg-slate-50 disabled:text-slate-500"
                      >
                        {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${admin.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {admin.lastLoginAt ? formatAdminDate(admin.lastLoginAt) : 'Never'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        disabled={isSelf || busyId === admin.id}
                        onClick={() => void handleStatusToggle(admin)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {admin.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                )
              })}
              {!loading && users.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No administrators found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40">Previous</button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Role responsibilities</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {roles.map((r) => (
            <div key={r} className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-800">{roleLabels[r]}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{roleDescriptions[r]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
