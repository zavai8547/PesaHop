import { useEffect, useState, type FormEvent } from 'react'
import SectionPage from '../../components/ui/SectionPage'
import {
  createSupportTicket, getSupportTicket, getSupportTickets, replyToSupportTicket,
  supportCategories, supportPriorities, type SupportCategory, type SupportPriority,
  type SupportTicket, type SupportTicketDetail,
} from '../../services/supportTickets'

function describeError(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function ContactSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [detail, setDetail] = useState<SupportTicketDetail | null>(null)
  const [category, setCategory] = useState<SupportCategory>('Payments')
  const [priority, setPriority] = useState<SupportPriority>('Normal')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    getSupportTickets(page).then(result => {
      if (active) {
        setTickets(result.items)
        setTotalPages(result.totalPages)
      }
    }).catch((err: unknown) => {
      if (active) setError(describeError(err))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [page])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (subject.trim().length < 5 || message.trim().length < 20) {
      setError('Enter a subject of at least 5 characters and a message of at least 20 characters.')
      return
    }
    setBusy(true)
    try {
      const result = await createSupportTicket({ subject: subject.trim(), category, priority, message: message.trim() })
      setDetail(result)
      setNotice('Ticket created: ' + result.ticket.reference)
      setSubject('')
      setMessage('')
      const list = await getSupportTickets(1)
      setTickets(list.items)
      setTotalPages(list.totalPages)
      setPage(1)
    } catch (err) {
      setError(describeError(err))
    } finally {
      setBusy(false)
    }
  }
  async function openTicket(id: string) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      setDetail(await getSupportTicket(id))
      setReply('')
    } catch (err) {
      setError(describeError(err))
    } finally {
      setBusy(false)
    }
  }
  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || !reply.trim()) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      setDetail(await replyToSupportTicket(detail.ticket.id, reply.trim()))
      setReply('')
      setNotice('Reply sent.')
    } catch (err) {
      setError(describeError(err))
    } finally {
      setBusy(false)
    }
  }
  function changePage(next: number) {
    setLoading(true)
    setError('')
    setPage(next)
  }

  return (
    <SectionPage title="Contact Support" description="Get help with your PesaHop account and payments.">
      <div className="space-y-6">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-emerald-700">{notice}</p>}
        <section className="panel">
          <h3 className="font-bold text-slate-900">Submit a support request</h3>
          <form onSubmit={submit} className="mt-5 space-y-4">
            <label className="form-label">Category
              <select className="form-input" value={category} onChange={e => setCategory(e.target.value as SupportCategory)}>
                {supportCategories.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="form-label">Priority
              <select className="form-input" value={priority} onChange={e => setPriority(e.target.value as SupportPriority)}>
                {supportPriorities.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="form-label">Subject
              <input className="form-input" value={subject} onChange={e => setSubject(e.target.value)} minLength={5} maxLength={120} required />
            </label>
            <label className="form-label">Message
              <textarea className="form-input min-h-32" value={message} onChange={e => setMessage(e.target.value)} minLength={20} maxLength={3000} required />
            </label>
            <button className="primary-button" disabled={busy}>{busy ? 'Submitting…' : 'Submit request'}</button>
          </form>
        </section>
        <section className="panel">
          <h3 className="font-bold text-slate-900">Your tickets</h3>
          {loading ? <p role="status" className="mt-4">Loading tickets…</p> :
            tickets.length === 0 ? <p className="mt-4 text-slate-500">No tickets to display.</p> :
              <div className="mt-4 divide-y divide-slate-100">
                {tickets.map(ticket => (
                  <div key={ticket.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <p className="font-semibold">{ticket.subject}</p>
                      <p className="text-sm text-slate-500">{ticket.reference} · {ticket.status} · {formatDate(ticket.createdAt)}</p>
                    </div>
                    <button className="primary-button" disabled={busy} onClick={() => void openTicket(ticket.id)}>View ticket</button>
                  </div>
                ))}
              </div>}
          <div className="mt-4 flex gap-3">
            <button disabled={page <= 1 || loading} onClick={() => changePage(page - 1)}>Previous</button>
            <span>Page {page} of {Math.max(1, totalPages)}</span>
            <button disabled={page >= totalPages || loading} onClick={() => changePage(page + 1)}>Next</button>
          </div>
        </section>
        {detail && <section className="panel">
          <h3 className="font-bold text-slate-900">{detail.ticket.subject}</h3>
          <p className="text-sm text-slate-500">{detail.ticket.reference} · {detail.ticket.status}</p>
          <div className="mt-4 space-y-3">
            {detail.messages.map(item => <article key={item.id} className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs text-slate-500">{item.authorType} · {formatDate(item.createdAt)}</p>
              <p className="mt-2 whitespace-pre-wrap">{item.body}</p>
            </article>)}
          </div>
          {detail.ticket.status !== 'Closed' && detail.ticket.status !== 'Resolved' &&
            <form onSubmit={sendReply} className="mt-4 space-y-3">
              <label className="form-label">Reply
                <textarea className="form-input" value={reply} onChange={e => setReply(e.target.value)} maxLength={3000} required />
              </label>
              <button className="primary-button" disabled={busy || !reply.trim()}>Send reply</button>
            </form>}
        </section>}
      </div>
    </SectionPage>
  )
}
