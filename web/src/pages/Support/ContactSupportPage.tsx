import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Headphones,
  MessageSquare,
  Send,
  Ticket,
} from 'lucide-react'

import SectionPage from '../../components/ui/SectionPage'
import {
  createSupportTicket,
  getSupportTickets,
  type SupportCategory,
  type SupportTicket,
} from '../../services/supportTickets'

const categories: SupportCategory[] = [
  'Payments',
  'Withdrawals',
  'Account',
  'Verification',
  'Technical issue',
  'Other',
]

export default function ContactSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>(getSupportTickets)
  const [category, setCategory] = useState<SupportCategory>('Payments')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [transactionReference, setTransactionReference] = useState('')
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicket | null>(null)
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

    try {
      const ticket = createSupportTicket({
        category,
        subject: subject.trim(),
        message: message.trim(),
        transactionReference: transactionReference.trim(),
      })

      setTickets(getSupportTickets())
      setSubmittedTicket(ticket)
      setSubject('')
      setMessage('')
      setTransactionReference('')
      setCategory('Payments')
    } catch {
      setError('We could not save your ticket. Please try again.')
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString('en-KE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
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
              <p className="text-xs text-slate-500">{tickets.length} saved ticket(s)</p>
            </div>
          </div>
        </div>

        {submittedTicket && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 text-emerald-700" size={22} />
              <div>
                <h3 className="font-bold text-emerald-900">
                  Support request created
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  Your reference number is:
                </p>
                <p className="mt-2 text-lg font-bold tracking-wide text-emerald-900">
                  {submittedTicket.id}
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
                Describe the problem and provide any relevant reference details.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="form-label">
                Issue category
                <select
                  className="form-input"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as SupportCategory)
                  }
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="form-label">
                Subject
                <input
                  className="form-input"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Briefly describe your issue"
                  maxLength={120}
                  required
                />
              </label>

              <label className="form-label">
                Transaction reference (optional)
                <input
                  className="form-input"
                  value={transactionReference}
                  onChange={(event) => setTransactionReference(event.target.value)}
                  placeholder="Enter a transaction or withdrawal reference"
                  maxLength={100}
                />
              </label>

              <label className="form-label">
                Message
                <textarea
                  className="form-input min-h-36 resize-y"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Explain what happened, what you expected and any steps you have already tried..."
                  minLength={20}
                  maxLength={3000}
                  required
                />
                <span className="mt-1 text-xs font-normal text-slate-400">
                  {message.length}/3000 characters
                </span>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" className="primary-button">
                <Send size={16} />
                Submit request
              </button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="panel">
              <h3 className="font-bold text-slate-900">Before submitting</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  Include your transaction reference where applicable.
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

            <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertCircle size={19} />
                <h3 className="font-bold">Important notice</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-amber-800">
                This support form is currently a frontend demo. Requests are
                saved only in this browser and are not yet delivered to a
                PesaHop support agent.
              </p>
            </section>
          </div>
        </div>

        <section className="panel">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Your recent requests</h3>
              <p className="mt-1 text-sm text-slate-500">
                Support requests saved in this browser.
              </p>
            </div>
            <Ticket className="text-slate-400" size={22} />
          </div>

          {tickets.length === 0 ? (
            <div className="py-10 text-center">
              <MessageSquare className="mx-auto text-slate-300" size={32} />
              <p className="mt-3 text-sm font-medium text-slate-600">
                You haven't submitted any support requests.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {tickets.slice(0, 10).map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{ticket.subject}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {ticket.id} · {ticket.category} · {formatDate(ticket.createdAt)}
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <Clock3 size={13} />
                    {ticket.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="text-xs text-slate-400">
          Demo mode: ticket records are stored in your browser's local storage.
          They are not synchronized across devices or visible to administrators.
        </p>
      </div>
    </SectionPage>
  )
}
