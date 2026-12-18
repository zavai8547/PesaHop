import { useMemo, useState } from 'react'
import { Search, Shield, UserPlus, Users } from 'lucide-react'

type AdminRole = 'Super Admin' | 'Finance Admin' | 'Support Admin' | 'Compliance Admin' | 'Technical Admin'
type AdminStatus = 'Active' | 'Invited' | 'Suspended'

type AdminUser = {
  id: string
  name: string
  email: string
  role: AdminRole
  status: AdminStatus
  lastActive: string
}

const initialUsers: AdminUser[] = [
  { id: 'ADM-001', name: 'System Administrator', email: 'admin@pesahop.example', role: 'Super Admin', status: 'Active', lastActive: '2026-12-09 10:35' },
  { id: 'ADM-002', name: 'Finance Operator', email: 'finance@pesahop.example', role: 'Finance Admin', status: 'Active', lastActive: '2026-12-09 09:20' },
  { id: 'ADM-003', name: 'Customer Support', email: 'support@pesahop.example', role: 'Support Admin', status: 'Active', lastActive: '2026-12-08 16:42' },
  { id: 'ADM-004', name: 'Compliance Officer', email: 'compliance@pesahop.example', role: 'Compliance Admin', status: 'Active', lastActive: '2026-12-08 11:05' },
  { id: 'ADM-005', name: 'Technical Operator', email: 'technical@pesahop.example', role: 'Technical Admin', status: 'Invited', lastActive: 'Never' },
]

const roles: AdminRole[] = ['Super Admin', 'Finance Admin', 'Support Admin', 'Compliance Admin', 'Technical Admin']

const roleDescriptions: Record<AdminRole, string> = {
  'Super Admin': 'Full platform administration. Restrict to the smallest possible number of trusted people.',
  'Finance Admin': 'Financial operations, withdrawals, wallet reviews and reconciliation workflows.',
  'Support Admin': 'Merchant support and limited account assistance. No financial approval permissions.',
  'Compliance Admin': 'Verification reviews, compliance cases and related records.',
  'Technical Admin': 'Technical configuration, provider monitoring and system diagnostics.',
}

const statusClass: Record<AdminStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700',
  Invited: 'bg-amber-50 text-amber-700',
  Suspended: 'bg-red-50 text-red-700',
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [showInvite, setShowInvite] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AdminRole>('Support Admin')
  const [message, setMessage] = useState('')

  const filtered = useMemo(() => users.filter(user => {
    const term = search.toLowerCase()
    const matchesSearch = [user.name, user.email, user.id].some(value => value.toLowerCase().includes(term))
    return matchesSearch && (roleFilter === 'All' || user.role === roleFilter)
  }), [users, search, roleFilter])

  function inviteUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage('Enter a name and a valid email address.')
      return
    }
    if (users.some(user => user.email.toLowerCase() === cleanEmail)) {
      setMessage('An admin with that email already exists.')
      return
    }

    setUsers(current => [...current, {
      id: `ADM-${String(Date.now()).slice(-6)}`,
      name: cleanName,
      email: cleanEmail,
      role,
      status: 'Invited',
      lastActive: 'Never',
    }])
    setName('')
    setEmail('')
    setRole('Support Admin')
    setMessage('Demo invitation added. No email was sent and no account was created.')
    setShowInvite(false)
  }

  function changeRole(id: string, nextRole: AdminRole) {
    setUsers(current => current.map(user => user.id === id ? { ...user, role: nextRole } : user))
  }

  function toggleStatus(id: string) {
    setUsers(current => current.map(user => {
      if (user.id !== id || user.role === 'Super Admin') return user
      return { ...user, status: user.status === 'Suspended' ? 'Active' : 'Suspended' }
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">DEMO ACCESS CONTROL</span>
          <h1 className="text-2xl font-bold text-slate-900">Admin users & roles</h1>
          <p className="mt-1 text-sm text-slate-500">Preview internal administrator accounts and role assignments.</p>
        </div>
        <button type="button" onClick={() => { setShowInvite(value => !value); setMessage('') }} className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <UserPlus size={16} /> Add admin
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        This is a frontend demonstration only. It does not invite users, create admin accounts, authenticate anyone,
        or enforce permissions. Real roles must be checked by API policies on every protected endpoint.
      </div>

      {showInvite && (
        <form onSubmit={inviteUser} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Add demo administrator</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Full name</span>
              <input value={name} onChange={event => setName(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Email address</span>
              <input type="email" value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Role</span>
              <select value={role} onChange={event => setRole(event.target.value as AdminRole)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {roles.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
          <div className="mt-4 flex gap-2">
            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Add demo user</button>
            <button type="button" onClick={() => setShowInvite(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
          </div>
        </form>
      )}

      {message && !showInvite && <p className="text-sm text-slate-600">{message}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Users size={20} className="text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Demo administrators</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{users.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Shield size={20} className="text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Active accounts</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{users.filter(user => user.status === 'Active').length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <UserPlus size={20} className="text-amber-600" />
          <p className="mt-3 text-sm text-slate-500">Pending invitations</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{users.filter(user => user.status === 'Invited').length}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search admins..." className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500" />
        </div>
        <select value={roleFilter} onChange={event => setRoleFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="All">All roles</option>
          {roles.map(item => <option key={item}>{item}</option>)}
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
                <th className="px-5 py-3 font-semibold">Last active</th>
                <th className="px-5 py-3 font-semibold">Demo actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(user => (
                <tr key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">{user.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                    <p className="text-xs text-slate-400">{user.id}</p>
                  </td>
                  <td className="px-5 py-4">
                    <select value={user.role} onChange={event => changeRole(user.id, event.target.value as AdminRole)} disabled={user.role === 'Super Admin'} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs disabled:bg-slate-50 disabled:text-slate-500">
                      {roles.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[user.status]}`}>{user.status}</span></td>
                  <td className="px-5 py-4 text-slate-600">{user.lastActive}</td>
                  <td className="px-5 py-4">
                    <button type="button" disabled={user.role === 'Super Admin' || user.status === 'Invited'} onClick={() => toggleStatus(user.id)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                      {user.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No administrators found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Role responsibilities</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {roles.map(item => (
            <div key={item} className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-800">{item}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{roleDescriptions[item]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
