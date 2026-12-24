import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { MessageSquare, Send, X } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  fetchAdminSupportTicketById,
  fetchAdminSupportTickets,
  replyToAdminSupportTicket,
  updateAdminSupportTicket,
  type AdminSupportStatusCountsDto,
  type AdminSupportTicketDetailDto,
  type AdminSupportTicketSummaryDto,
} from '../../../services/admin/adminApiService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
} from '../../../components/admin/ui/AdminPrimitives'

const categories = [
  'All',
  'Account and login',
  'Payments',
  'Withdrawals',
  'Payment links',
  'Transactions',
  'Wallet',
  'Technical issue',
  'Other',
]

const statuses = ['Open', 'In Review', 'Resolved', 'Closed']
const priorities = ['Low', 'Normal', 'High']

const emptyCounts: AdminSupportStatusCountsDto = {
  totalCount: 0,
  openCount: 0,
  inReviewCount: 0,
  resolvedCount: 0,
  closedCount: 0,
}

const priorityBadge: Record<string, string> = {
  High: 'bg-red-50 text-red-700 ring-red-600/20',
  Normal: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Low: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

export default function AdminSupportTicketsPage() {
  const [tickets, setTickets] = useState<AdminSupportTicketSummaryDto[]>([])
  const [counts, setCounts] = useState<AdminSupportStatusCountsDto>(emptyCounts)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const [selected, setSelected] = useState<AdminSupportTicketDetailDto | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const [updatingMeta, setUpdatingMeta] = useState(false)

  const reload = useCallback(async () => {
    try {
      const data = await fetchAdminSupportTickets({
        page,
        pageSize: 20,
        search,
        status: statusFilter,
        category: categoryFilter,
        priority: priorityFilter,
      })
      setTickets(data.items)
      setCounts(data.summary)
      setTotalPages(data.totalPages)
      setTotalCount(data.totalCount)
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load support tickets.')
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter, categoryFilter, priorityFilter])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      fetchAdminSupportTickets({
        page,
        pageSize: 20,
        search,
        status: statusFilter,
        category: categoryFilter,
        priority: priorityFilter,
      })
        .then((data) => {
          if (!active) return
          setTickets(data.items)
          setCounts(data.summary)
          setTotalPages(data.totalPages)
          setTotalCount(data.totalCount)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err instanceof ApiError ? err.message : 'Unable to load support tickets.')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 200)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, search, statusFilter, categoryFilter, priorityFilter])

  async function openTicket(id: string) {
    setLoadingDetail(true)
    setReplyError('')
    setReplyText('')
    try {
      const detail = await fetchAdminSupportTicketById(id)
      setSelected(detail)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load ticket details.')
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleUpdateMeta(patch: { status?: string; priority?: string }) {
    if (!selected) return
    setUpdatingMeta(true)
    setReplyError('')
    try {
      const updated = await updateAdminSupportTicket(selected.ticket.id, patch)
      setSelected(updated)
      await reload()
    } catch (err) {
      setReplyError(err instanceof ApiError ? err.message : 'Unable to update ticket.')
    } finally {
      setUpdatingMeta(false)
    }
  }

  async function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const text = replyText.trim()
    if (!text) {
      setReplyError('Enter a support reply message.')
      return
    }

    setSendingReply(true)
    setReplyError('')
    try {
      const updated = await replyToAdminSupportTicket(selected.ticket.id, text)
      setSelected(updated)
      setReplyText('')
      await reload()
    } catch (err) {
      setReplyError(err instanceof ApiError ? err.message : 'Unable to send reply.')
    } finally {
      setSendingReply(false)
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Support Tickets"
        description="Review merchant support requests, respond to threads and manage resolution status."
      />

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total tickets" value={String(counts.totalCount)} />
        <AdminMetricCard label="Open" value={String(counts.openCount)} detail="Awaiting first response" />
        <AdminMetricCard label="In review" value={String(counts.inReviewCount)} />
        <AdminMetricCard label="Resolved / Closed" value={String(counts.resolvedCount + counts.closedCount)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-4">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search reference, subject or merchant..."
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 md:col-span-1"
          />
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="All">All statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            {categories.map((c) => <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1) }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="All">All priorities</option>
            {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Ticket</th>
                <th className="px-5 py-3 font-semibold">Merchant</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Updated</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7}><AdminEmptyState message="Loading support tickets..." /></td></tr>
              ) : tickets.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-slate-900">{t.subject}</span>
                    <span className="mt-1 flex items-center gap-2 font-mono text-xs text-slate-500">
                      {t.reference}
                      <span className="inline-flex items-center gap-1 font-sans">
                        <MessageSquare size={12} /> {t.messageCount}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-slate-800">{t.merchantName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{t.merchantEmail}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{t.category}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${priorityBadge[t.priority] ?? priorityBadge.Normal}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-5 py-4"><AdminStatusBadge status={t.status} /></td>
                  <td className="px-5 py-4 text-xs text-slate-500">{formatAdminDate(t.updatedAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => void openTicket(t.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && tickets.length === 0 && (
                <tr><td colSpan={7}><AdminEmptyState message="No support tickets match your filters." /></td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Showing {tickets.length} of {totalCount} tickets</span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <span>Page {page} of {totalPages}</span>
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40">Previous</button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      </div>

      {(selected || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setSelected(null)}>
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            {loadingDetail && !selected ? (
              <p className="py-12 text-center text-sm text-slate-500">Loading conversation...</p>
            ) : selected ? (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-slate-400">{selected.ticket.reference}</p>
                    <h2 className="mt-1 truncate text-lg font-bold text-slate-900">{selected.ticket.subject}</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {selected.ticket.merchantName} ({selected.ticket.merchantEmail}) · {selected.ticket.category}
                    </p>
                  </div>
                  <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close">
                    <X size={19} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 rounded-xl bg-slate-50 p-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    Status
                    <select
                      disabled={updatingMeta}
                      value={selected.ticket.status}
                      onChange={(e) => void handleUpdateMeta({ status: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    Priority
                    <select
                      disabled={updatingMeta}
                      value={selected.ticket.priority}
                      onChange={(e) => void handleUpdateMeta({ priority: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                    >
                      {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </label>
                </div>

                <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
                  {selected.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-4 text-sm ${
                        msg.authorType === 'Support'
                          ? 'ml-6 border border-emerald-200 bg-emerald-50 text-emerald-950'
                          : 'mr-6 bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold">{msg.authorType === 'Support' ? 'PesaHop Support' : selected.ticket.merchantName}</span>
                        <span>{formatAdminDate(msg.createdAt)}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-6">{msg.body}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleReply} className="space-y-3 border-t border-slate-100 pt-4">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={selected.ticket.status === 'Closed' || sendingReply}
                    maxLength={3000}
                    placeholder={selected.ticket.status === 'Closed' ? 'Reopen this ticket to reply.' : 'Write a reply as PesaHop Support...'}
                    className="form-input min-h-20 resize-y"
                  />
                  {replyError && <p role="alert" className="text-xs text-red-600">{replyError}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={selected.ticket.status === 'Closed' || sendingReply}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B1D35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#122947] disabled:opacity-50"
                    >
                      <Send size={15} /> {sendingReply ? 'Sending...' : 'Send reply'}
                    </button>
                  </div>
                </form>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
