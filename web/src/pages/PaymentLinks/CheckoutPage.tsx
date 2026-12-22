import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CreditCard, Smartphone } from 'lucide-react'
import { fetchPublicPaymentLink } from '../../services/paymentLinks'
import type { PublicPaymentLink } from '../../types/paymentLink'

export default function CheckoutPage() {
  const { slug } = useParams()
  const [link, setLink] = useState<PublicPaymentLink | null>(null)
  const [loading, setLoading] = useState(Boolean(slug))
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(amount)

    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter a valid amount.')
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

    setError('')
    setSubmitted(true)
  }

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
          {submitted ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">✓</div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">Checkout preview submitted</h2>
              <p className="mt-2 text-sm text-slate-500">Payment provider processing is not connected yet. No money was charged.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Amount to pay (KSh)</label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-semibold outline-none focus:border-emerald-500"
              />

              <p className="mt-2 text-xs text-slate-400">
                {activeLink.minAmount != null ? `Minimum KSh ${activeLink.minAmount}` : 'No minimum'}
                {' · '}
                {activeLink.maxAmount != null ? `Maximum KSh ${activeLink.maxAmount}` : 'No maximum'}
              </p>

              <h3 className="mb-3 mt-7 text-sm font-semibold text-slate-700">Payment method</h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('mpesa')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${method === 'mpesa' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}
                >
                  <Smartphone size={18} /> M-Pesa
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold ${method === 'card' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}
                >
                  <CreditCard size={18} /> Card
                </button>
              </div>

              {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

              <button type="submit" className="primary-button mt-7 w-full justify-center">
                Continue with {method === 'mpesa' ? 'M-Pesa' : 'Card'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-400">Live link · Payment provider integration pending</p>
        </div>
      </div>
    </main>
  )
}
