import { useMemo, useState } from 'react'
import { Download, Search, ShieldCheck } from 'lucide-react'

type AuditEntry = {
  id: string
  actor: string
  role: string
  action: string
  resource: string
  ip: string
  createdAt: string
  result: 'Success' | 'Denied'
}

const entries: AuditEntry[] = [
  { id: 'AUD-1008', actor: 'admin@pesahop.example', role: 'Super Admin', action: 'Updated merchant status', resource: 'MER-1002', ip: '192.0.2.10', createdAt: '2026-12-09T10:35:00Z', result: 'Success' },
  { id: 'AUD-1007', actor: 'finance@pesahop.example', role: 'Finance Admin', action: 'Reviewed withdrawal', resource: 'WTH-2041', ip: '192.0.2.11', createdAt: '2026-12-09T09:20:00Z', result: 'Success' },
  { id: 'AUD-1006', actor: 'support@pesahop.example', role: 'Support Admin', action: 'Viewed merchant profile', resource: 'MER-1005', ip: '192.0.2.12', createdAt: '2026-12-08T16:42:00Z', result: 'Success' },
  { id: 'AUD-1005', actor: 'finance@pesahop.example', role: 'Finance Admin', action: 'Attempted wallet adjustment', resource: 'WAL-3004', ip: '192.0.2.11', createdAt: '2026-12-08T14:10:00Z', result: 'Denied' },
  { id: 'AUD-1004', actor: 'compliance@pesahop.example', role: 'Compliance Admin', action: 'Approved verification', resource: 'VER-5012', ip: '192.0.2.13', createdAt: '2026-12-08T11:05:00Z', result: 'Success' },
  { id: 'AUD-1003', actor: 'admin@pesahop.example', role: 'Super Admin', action: 'Changed pricing draft', resource: 'PRICE-DRAFT-01', ip: '192.0.2.10', createdAt: '2026-12-07T15:30:00Z', result: 'Success' },
  { id: 'AUD-1002', actor: 'technical@pesahop.example', role: 'Technical Admin', action: 'Viewed provider configuration', resource: 'PROVIDER-PAYHERO', ip: '192.0.2.14', createdAt: '2026-12-07T12:15:00Z', result: 'Success' },
]

export default function AuditLogsPage() {
  const [search, setSearch] = useState('')
  const [resultFilter, setResultFilter] = useState('All')

  const filtered = useMemo(() => entries.filter(entry => {
    const term = search.toLowerCase()
    const matchesSearch = [entry.id, entry.actor, entry.role, entry.action, entry.resource]
      .some(value => value.toLowerCase().includes(term))
    const matchesResult = resultFilter === 'All' || entry.result === resultFilter
    return matchesSearch && matchesResult
  }), [search, resultFilter])

  function exportCsv() {
    const rows = [
      ['Audit ID', 'Actor', 'Role', 'Action', 'Resource', 'IP', 'Timestamp', 'Result'],
      ...filtered.map(entry => [entry.id, entry.actor, entry.role, entry.action, entry.resource, entry.ip, entry.createdAt, entry.result]),
    ]
    const csv = rows.map(row => row.map(value => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'pesahop-demo-audit-logs.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">DEMO DATA</span>
          <h1 className="text-2xl font-bold text-slate-900">Audit logs</h1>
          <p className="mt-1 text-sm text-slate-500">Review a sample history of administrative activity.</p>
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <ShieldCheck size={19} className="mt-0.5 shrink-0" />
        <p>These entries are illustrative and are not an authoritative audit trail. Production audit records must be written by the backend, protected from alteration, and retained according to policy.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search actor, action, resource or ID..." className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500" />
        </div>
        <select value={resultFilter} onChange={event => setResultFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none">
          <option>All</option>
          <option>Success</option>
          <option>Denied</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Activity history</h2>
          <span className="text-xs text-slate-500">{filtered.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Audit ID / Actor</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Resource</th>
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-5 py-3 font-semibold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(entry => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">{entry.id}</p>
                    <p className="mt-1 text-xs text-slate-500">{entry.actor}</p>
                    <p className="text-xs text-slate-400">{entry.role}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{entry.action}</td>
                  <td className="px-5 py-4 text-slate-600">{entry.resource}</td>
                  <td className="px-5 py-4 text-slate-600">{new Date(entry.createdAt).toLocaleString('en-KE')}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${entry.result === 'Success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {entry.result}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">No audit entries match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
