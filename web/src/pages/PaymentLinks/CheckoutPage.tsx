import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Mail,
  RefreshCw,
  Smartphone,
  XCircle,
} from 'lucide-react'
import { ApiError } from '../../services/api'
import {
  fetchPublicCheckoutStatus,
  fetchPublicPaymentLink,
  initiatePublicStkPush,
  joinCardWaitlist,
  type PublicCheckoutStatusResponse,
  type PublicStkPushResponse,
} from '../../services/paymentLinks'
import type { PublicPaymentLink } from '../../types/paymentLink'

const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/
const POLL_INTERVAL_MS = 4000
const MAX_POLL_ATTEMPTS = 30 // ~2 minutes

export default function CheckoutPage() {
  const { slug } = useParams()
  const [link, setLink] = useState<PublicPaymentLink | null>(null)
  const [loading, setLoading] = useState(Boolean(slug))

  const [amount, setAmount] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [waitlistEmail, setWaitlistEmail] = useState('')
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false)
  const [waitlistNotice, setWaitlistNotice] = useState('')
  const [waitlistError, setWaitlistError] = useState('')

  const [activePayment, setActivePayment] = useState<PublicStkPushResponse | null>(null)
  const [paymentStatus, setPaymentStatus] = useState<PublicCheckoutStatusResponse | null>(null)
  const [checking, setChecking] = useState(false)
  const [pollCount, setPollCount] = useState(0)

  useEffect(() => {
    let active = true
    if (!slug) {
      return
    }

    fetchPublicPaymentLink(slug)
      .then((data) => {
        if (active) setLink(data)
      })
      .catch(() => {
        if (active) setLink(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  const checkStatus = useCallback(
    async (reference: string) => {
      if (!slug) return
      setChecking(true)
      try {
        const res = await fetchPublicCheckoutStatus(slug, reference)
        setPaymentStatus(res)
      } catch {
        // Keep waiting quietly if transient network error during polling
      } finally {
        setChecking(false)
      }
    },
    [slug],
  )

  useEffect(() => {
    if (!activePayment || !slug) return
    const currentStatus = paymentStatus?.status ?? activePayment.status
    if (currentStatus === 'Successful' || currentStatus === 'Failed') return
    if (pollCount >= MAX_POLL_ATTEMPTS) return

    const timer = window.setTimeout(() => {
      setPollCount((c) => c + 1)
      void checkStatus(activePayment.reference)
    }, POLL_INTERVAL_MS)

    return () => window.clearTimeout(timer)
  }, [activePayment, paymentStatus, pollCount, slug, checkStatus])

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#0B1D35] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading payment page...</p>
        </div>
      </main>
    )
  }

  if (!link || link.status !== 'Active') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Payment link unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">This link may have expired or been deactivated.</p>
        </div>
      </main>
    )
  }

  const activeLink = link

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!slug) return
    setError('')

    if (method === 'card') {
      setError('Card payments are coming soon. Please pay using M-Pesa.')
      return
    }

    const value = Number(amount)
    if (!Number.isFinite(value) || value < 1 || value > 250000) {
      setError('Enter a valid amount between KSh 1 and KSh 250,000.')
      return
    }

    if (activeLink.minAmount != null && value < activeLink.minAmount) {
      setError(`The minimum amount is KSh ${activeLink.minAmount}.`)
      return
    }

    if (activeLink.maxAmount != null && value > activeLink.maxAmount) {
      setError(`The maximum amount is KSh ${activeLink.maxAmount}.`)
      return
    }

    const compactPhone = phoneNumber.trim().replace(/[\s-]/g, '')
    if (!KENYAN_PHONE_REGEX.test(compactPhone)) {
      setError('Enter a valid Kenyan M-Pesa number, e.g. 0712345678 or 0112345678.')
      return
    }

    setSubmitting(true)
    try {
      const response = await initiatePublicStkPush(slug, {
        amount: value,
        phoneNumber: compactPhone,
        customerName: customerName.trim() || undefined,
      })
      setActivePayment(response)
      setPaymentStatus({
        reference: response.reference,
        status: response.status,
        amount: response.amount,
        updatedAt: new Date().toISOString(),
      })
      setPollCount(0)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not send the M-Pesa prompt right now. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function handleReset() {
    setActivePayment(null)
    setPaymentStatus(null)
    setPollCount(0)
    setError('')
  }

  async function handleJoinWaitlist() {
    if (!slug) return
    setWaitlistError('')
    setWaitlistNotice('')

    const trimmed = waitlistEmail.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setWaitlistError('Enter a valid email address so we can notify you.')
      return
    }

    setWaitlistSubmitting(true)
    try {
      const res = await joinCardWaitlist(slug, trimmed)
      setWaitlistNotice(res.message)
      setWaitlistEmail('')
    } catch (err) {
      setWaitlistError(
        err instanceof ApiError
          ? err.message
          : 'Could not save your email right now. Please try again.',
      )
    } finally {
      setWaitlistSubmitting(false)
    }
  }

  const resolvedStatus = paymentStatus?.status ?? activePayment?.status

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl">
        <div className="bg-[#101c2e] px-7 py-8 text-white">
          <p className="text-sm font-medium text-emerald-300">{activeLink.businessName}</p>
          <h1 className="mt-3 text-2xl font-bold">{activeLink.title}</h1>
          {activeLink.description && (
            <p className="mt-2 text-sm text-slate-300">{activeLink.description}</p>
          )}
        </div>

        <div className="p-7">
          {activePayment && resolvedStatus === 'Successful' ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">Payment confirmed!</h2>
              <p className="mt-2 text-sm text-slate-600">
                Thank you for paying <strong>KSh {activePayment.amount.toLocaleString('en-KE')}</strong> to{' '}
                <strong>{activeLink.businessName}</strong>.
              </p>

              <div className="mt-5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="font-mono font-semibold text-slate-800">{activePayment.reference}</span>
                </div>
                {paymentStatus?.mpesaReceipt && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">M-Pesa Receipt</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {paymentStatus.mpesaReceipt}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Make another payment
              </button>
            </div>
          ) : activePayment && resolvedStatus === 'Failed' ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <XCircle size={32} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">Payment not completed</h2>
              <p className="mt-2 text-sm text-slate-600">
                {paymentStatus?.failureReason ||
                  'The M-Pesa prompt was cancelled or timed out. No money was charged.'}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="primary-button mt-6 w-full justify-center"
              >
                Try again
              </button>
            </div>
          ) : activePayment ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Loader2 size={28} className="animate-spin" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">Check your phone</h2>
              <p className="mt-2 text-sm text-slate-600">
                We sent an M-Pesa prompt for{' '}
                <strong>KSh {activePayment.amount.toLocaleString('en-KE')}</strong> to{' '}
                <strong>{activePayment.phoneNumber}</strong>. Enter your M-Pesa PIN to finish.
              </p>

              <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="font-mono font-semibold text-slate-800">{activePayment.reference}</span>
                </div>
                <p className="mt-2 text-slate-500">
                  {pollCount >= MAX_POLL_ATTEMPTS
                    ? 'Still waiting for confirmation. Tap below if you have entered your PIN.'
                    : 'Waiting automatically for M-Pesa confirmation...'}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => void checkStatus(activePayment.reference)}
                  disabled={checking}
                  className="primary-button w-full justify-center gap-2 disabled:opacity-60"
                >
                  <RefreshCw size={16} className={checking ? 'animate-spin' : ''} />
                  {checking ? 'Checking status...' : 'Check payment status'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel & start over
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)}>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Amount to pay (KSh)
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-semibold outline-none focus:border-emerald-500"
              />

              <p className="mt-2 text-xs text-slate-400">
                {activeLink.minAmount != null ? `Minimum KSh ${activeLink.minAmount}` : 'No minimum'}
                {' · '}
                {activeLink.maxAmount != null ? `Maximum KSh ${activeLink.maxAmount}` : 'No maximum'}
              </p>

              <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Payment method</h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMethod('mpesa')
                    setError('')
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                    method === 'mpesa'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Smartphone size={18} /> M-Pesa
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                    method === 'card'
                      ? 'border-slate-400 bg-slate-100 text-slate-700'
                      : 'border-slate-200 text-slate-400'
                  }`}
                >
                  <CreditCard size={18} /> Card
                </button>
              </div>

              {method === 'mpesa' && (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      M-Pesa phone number
                    </label>
                    <input
                      required
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0712345678"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Your name <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {method === 'card' && (
                <div className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Card payments are coming soon</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        We&apos;re working on bringing card payments to PesaHop. Leave your email if
                        you&apos;d like us to notify you as soon as it launches.
                      </p>
                    </div>
                  </div>

                  {waitlistNotice ? (
                    <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                      {waitlistNotice}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        type="email"
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            void handleJoinWaitlist()
                          }
                        }}
                        placeholder="you@example.com"
                        aria-label="Email address for card payments notification"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                      />

                      {waitlistError && (
                        <p role="alert" className="text-xs font-medium text-rose-600">
                          {waitlistError}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleJoinWaitlist()}
                        disabled={waitlistSubmitting}
                        className="w-full rounded-xl bg-[#0B1D35] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132c4f] disabled:opacity-60"
                      >
                        {waitlistSubmitting ? 'Saving...' : 'Notify me when available'}
                      </button>
                      <p className="text-center text-[11px] text-slate-400">
                        We&apos;ll only email you when card payments launch. No charge is made.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMethod('mpesa')
                      setError('')
                      setWaitlistError('')
                    }}
                    className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                  >
                    Pay with M-Pesa instead
                  </button>
                </div>
              )}

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              {method === 'mpesa' && (
                <button
                  type="submit"
                  disabled={submitting}
                  className="primary-button mt-6 w-full justify-center disabled:opacity-60"
                >
                  {submitting ? 'Sending M-Pesa prompt...' : 'Pay with M-Pesa'}
                </button>
              )}
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-400">
            Secured by PesaHop · Powered by M-Pesa
          </p>
        </div>
      </div>
    </main>
  )
}
