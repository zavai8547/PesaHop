import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search } from 'lucide-react'
import { ApiError } from '../../../services/api'
import { fetchAdminAuditLogs, type PagedAuditLogsDto } from '../../../services/admin/adminApiService'

export default function AuditLogsPage() {
  const [data, setData] = useState<PagedAuditLogsDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [resultFilter, setResultFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    fetchAdminAuditLogs({ page, pageSize: 20, search, result: resultFilter })
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load audit logs.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, search, resultFilter, reloadTick])

  const entries = data?.items ?? []

  function exportCsv() {
    const rows = [
      ['Actor', 'Role', 'Action', 'Resource Type', 'Resource ID', 'Details', 'IP', 'Timestamp', 'Result'],
      ...entries.map((entry) => [
        entry.actorEmail,
        entry.actorRole,
        entry.action,
        entry.resourceType,
        entry.resourceId,
        entry.details,
        entry.ipAddress,
        entry.createdAt,
        entry.result,
      ]),
    ]
    const csv = rows.map((row) => row.map((v) => `"${v.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'pesahop-audit-logs.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit logs</h1>
          <p className="mt-1 text-sm text-slate-500">Review administrative actions across the platform.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              setReloadTick((t) => t + 1)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={exportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setPage(1)
            setSearch(searchInput.trim())
          }}
          className="flex flex-1 gap-2"
        >
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search actor, action, resource or details..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
        <select
          value={resultFilter}
          onChange={(event) => {
            setPage(1)
            setResultFilter(event.target.value)
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none"
        >
          <option value="All">All results</option>
          <option value="Success">Success</option>
          <option value="Denied">Denied</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Activity history</h2>
          <span className="text-xs text-slate-500">{data?.totalCount ?? 0} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Actor</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Resource</th>
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-5 py-3 font-semibold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">{entry.actorEmail}</p>
                    <p className="text-xs text-slate-400">{entry.actorRole}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-700">{entry.action}</p>
                    {entry.details && <p className="mt-0.5 text-xs text-slate-400">{entry.details}</p>}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-600">{entry.resourceType}</p>
                    <p className="font-mono text-xs text-slate-400">{entry.resourceId}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {new Date(entry.createdAt).toLocaleString('en-KE')}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        entry.result === 'Success'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && entries.length === 0 && !error && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                    {search || resultFilter !== 'All'
                      ? 'No audit entries match your filters.'
                      : 'No administrative activity recorded yet.'}
                  </td>
                </tr>
              )}
              {loading && entries.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading audit logs...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {entries.length} of {data?.totalCount ?? 0} entries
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
      </section>
    </div>
  )
}
