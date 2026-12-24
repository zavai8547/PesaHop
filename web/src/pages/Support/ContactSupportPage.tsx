import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Headphones,
  MessageSquare,
  Send,
  Ticket,
  X,
} from 'lucide-react'

import SectionPage from '../../components/ui/SectionPage'
import { ApiError } from '../../services/api'
import {
  createSupportTicket,
  fetchSupportTicketById,
  fetchSupportTickets,
  replyToSupportTicket,
  type SupportCategory,
  type SupportPriority,
  type SupportTicketDetail,
  type SupportTicketSummary,
} from '../../services/supportTickets'

const categories: SupportCategory[] = [
  'Account and login',
  'Payments',
  'Withdrawals',
  'Payment links',
  'Transactions',
  'Wallet',
  'Technical issue',
  'Other',
]

const priorities: SupportPriority[] = ['Low', 'Normal', 'High']

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function ContactSupportPage() {
  const [tickets, setTickets] = useState<SupportTicketSummary[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [category, setCategory] = useState<SupportCategory>('Payments')
  const [priority, setPriority] = useState<SupportPriority>('Normal')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicketSummary | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [selectedDetail, setSelectedDetail] = useState<SupportTicketDetail | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState('')
  const [sendingReply, setSendingReply] = useState(false)

  const loadTickets = useCallback(async (targetPage: number) => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await fetchSupportTickets(targetPage, 20)
      setTickets(data.items)
      setTotalCount(data.totalCount)
      setPage(data.page)
      setTotalPages(data.totalPages)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to load support requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    fetchSupportTickets(1, 20)
      .then((data) => {
        if (!active) return
        setTickets(data.items)
        setTotalCount(data.totalCount)
        setPage(data.page)
        setTotalPages(data.totalPages)
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err instanceof ApiError ? err.message : 'Unable to load support requests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmittedTicket(null)

    if (subject.trim().length < 5) {
      setError('Your subject must contain at least 5 characters.')
      return
    }

    if (message.trim().length < 20) {
      setError('Please provide more details. Your message must contain at least 20 characters.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createSupportTicket({
        category,
        priority,
        subject: subject.trim(),
        message: message.trim(),
      })

      setSubmittedTicket(created.ticket)
      setSubject('')
      setMessage('')
      setCategory('Payments')
      setPriority('Normal')
      await loadTickets(1)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'We could not submit your ticket. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function openTicket(id: string) {
    setLoadingDetail(true)
    setReplyError('')
    setReplyText('')
    try {
      const detail = await fetchSupportTicketById(id)
      setSelectedDetail(detail)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to load ticket details.')
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedDetail) return
    setReplyError('')

    const text = replyText.trim()
    if (!text) {
      setReplyError('Enter a reply message.')
      return
    }

    setSendingReply(true)
    try {
      const updated = await replyToSupportTicket(selectedDetail.ticket.id, text)
      setSelectedDetail(updated)
      setReplyText('')
      setTickets((current) =>
        current.map((item) => (item.id === updated.ticket.id ? updated.ticket : item)),
      )
    } catch (err) {
      setReplyError(err instanceof ApiError ? err.message : 'Unable to send reply.')
    } finally {
      setSendingReply(false)
    }
  }

  return (
    <SectionPage
      title="Contact Support"
      description="Get help with payments, withdrawals, your account and other PesaHop services."
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Headphones size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Customer support</p>
              <p className="text-xs text-slate-500">Help with your account</p>
            </div>
          </div>

          <div className="panel flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <MessageSquare size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Submit a ticket</p>
              <p className="text-xs text-slate-500">Tell us what happened</p>
            </div>
          </div>

          <div className="panel flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Ticket size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Track requests</p>
              <p className="text-xs text-slate-500">{totalCount} saved ticket(s)</p>
            </div>
          </div>
        </div>

        {loadError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {submittedTicket && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 text-emerald-700" size={22} />
              <div>
                <h3 className="font-bold text-emerald-900">
                  Support request created
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  Your reference number is:
                </p>
                <p className="mt-2 font-mono text-lg font-bold tracking-wide text-emerald-900">
                  {submittedTicket.reference}
                </p>
                <p className="mt-2 text-xs text-emerald-700">
                  Keep this reference number for future follow-up.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section className="panel">
            <div className="mb-6">
              <h3 className="font-bold text-slate-900">Submit a support request</h3>
              <p className="mt-1 text-sm text-slate-500">
                Describe the problem and choose the appropriate category and priority.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-label">
                  Issue category
                  <select
                    className="form-input"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as SupportCategory)}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="form-label">
                  Priority
                  <select
                    className="form-input"
                    value={priority}
                    onChange={(event) => setPriority(event.target.value as SupportPriority)}
                  >
                    {priorities.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="form-label">
                Subject
                <input
                  className="form-input"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Briefly describe your issue"
                  minLength={5}
                  maxLength={120}
                  required
                />
              </label>

              <label className="form-label">
                Message
                <textarea
                  className="form-input min-h-36 resize-y"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Explain what happened, include any transaction references, and note steps you have already tried..."
                  minLength={20}
                  maxLength={3000}
                  required
                />
                <span className="mt-1 text-xs font-normal text-slate-400">
                  {message.length}/3000 characters
                </span>
              </label>

              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" disabled={submitting} className="primary-button">
                <Send size={16} />
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="panel">
              <h3 className="font-bold text-slate-900">Before submitting</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  Include your transaction reference inside your message where applicable.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  Explain the issue clearly.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  Never share your password, PIN or OTP.
                </li>
              </ul>
            </section>
          </div>
        </div>

        <section className="panel">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Your recent requests</h3>
              <p className="mt-1 text-sm text-slate-500">
                Click any ticket to view the conversation thread or send a reply.
              </p>
            </div>
            <Ticket className="text-slate-400" size={22} />
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading support requests...</div>
          ) : tickets.length === 0 ? (
            <div className="py-10 text-center">
              <MessageSquare className="mx-auto text-slate-300" size={32} />
              <p className="mt-3 text-sm font-medium text-slate-600">
                You haven&apos;t submitted any support requests.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 divide-y divide-slate-100">
                {tickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => void openTicket(ticket.id)}
                    className="flex w-full flex-col justify-between gap-3 py-4 text-left transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{ticket.subject}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-mono">{ticket.reference}</span> · {ticket.category} · {ticket.priority} · {formatDate(ticket.createdAt)}
                      </p>
                    </div>
                    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      ticket.status === 'Resolved' || ticket.status === 'Closed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : ticket.status === 'In Review'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-blue-50 text-blue-700'
                    }`}>
                      <Clock3 size={13} />
                      {ticket.status}
                    </span>
                  </button>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Page {page} of {totalPages}</span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => void loadTickets(page - 1)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => void loadTickets(page + 1)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {(selectedDetail || loadingDetail) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {loadingDetail && !selectedDetail ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading ticket...</p>
            ) : selectedDetail ? (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="font-mono text-xs font-semibold text-slate-400">
                      {selectedDetail.ticket.reference}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {selectedDetail.ticket.subject}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedDetail.ticket.category} · {selectedDetail.ticket.priority} · {selectedDetail.ticket.status}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedDetail(null)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    aria-label="Close ticket"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
                  {selectedDetail.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-4 text-sm ${
                        msg.authorType === 'Merchant'
                          ? 'bg-slate-50 text-slate-800'
                          : 'bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold">{msg.authorType}</span>
                        <span>{formatDate(msg.createdAt)}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-6">{msg.body}</p>
                    </div>
                  ))}
                </div>

                {selectedDetail.ticket.status !== 'Resolved' &&
                selectedDetail.ticket.status !== 'Closed' ? (
                  <form onSubmit={handleReply} className="space-y-3 border-t border-slate-100 pt-4">
                    <textarea
                      className="form-input min-h-20 resize-y"
                      maxLength={3000}
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write a follow-up reply..."
                    />
                    {replyError && (
                      <p role="alert" className="text-xs text-rose-600">{replyError}</p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDetail(null)}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                      >
                        Close
                      </button>
                      <button type="submit" disabled={sendingReply} className="primary-button">
                        <Send size={15} />
                        {sendingReply ? 'Sending...' : 'Send reply'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="border-t border-slate-100 pt-4 text-right">
                    <button
                      onClick={() => setSelectedDetail(null)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                    >
                      Close
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </SectionPage>
  )
}
