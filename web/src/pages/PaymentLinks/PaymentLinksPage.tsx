import { useCallback, useEffect, useState } from 'react'
import { Copy, ExternalLink, Link2, Plus, Power, Trash2, X } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { ApiError } from '../../services/api'
import {
  createPaymentLink,
  deletePaymentLink,
  fetchPaymentLinks,
  updatePaymentLinkStatus,
} from '../../services/paymentLinks'
import type { PaymentLink } from '../../types/paymentLink'

export default function PaymentLinksPage() {
  const [links, setLinks] = useState<PaymentLink[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadLinks = useCallback(async (targetPage: number) => {
    setLoading(true)
    setLoadError('')
    try {
      const result = await fetchPaymentLinks(targetPage, 20)
      setLinks(result.items)
      setTotalCount(result.totalCount)
      setTotalPages(result.totalPages)
      setPage(result.page)
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load payment links right now.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    fetchPaymentLinks(1, 20)
      .then((result) => {
        if (!active) return
        setLinks(result.items)
        setTotalCount(result.totalCount)
        setTotalPages(result.totalPages)
        setPage(result.page)
      })
      .catch((err) => {
        if (!active) return
        setLoadError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load payment links right now.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    const min = minAmount ? Number(minAmount) : undefined
    const max = maxAmount ? Number(maxAmount) : undefined

    if (min !== undefined && (!Number.isFinite(min) || min < 1)) {
      setError('Minimum amount must be at least KSh 1.')
      return
    }

    if (max !== undefined && (!Number.isFinite(max) || max < 1)) {
      setError('Maximum amount must be at least KSh 1.')
      return
    }

    if (min !== undefined && max !== undefined && min > max) {
      setError('Minimum amount cannot exceed maximum amount.')
      return
    }

    setSubmitting(true)
    try {
      await createPaymentLink({
        title: title.trim(),
        description: description.trim(),
        minAmount: min,
        maxAmount: max,
      })
      setTitle('')
      setDescription('')
      setMinAmount('')
      setMaxAmount('')
      setShowModal(false)
      setNotice('Payment link created.')
      await loadLinks(1)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create payment link.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(link: PaymentLink) {
    setNotice('')
    const nextStatus = link.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const updated = await updatePaymentLinkStatus(link.id, nextStatus)
      setLinks(current => current.map(item => (item.id === updated.id ? updated : item)))
      setNotice(`Payment link marked ${updated.status}.`)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to update payment link status.')
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this payment link?')) return
    setNotice('')
    try {
      await deletePaymentLink(id)
      setNotice('Payment link deleted.')
      await loadLinks(page)
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to delete payment link.')
    }
  }

  async function handleCopy(slug: string) {
    const url = `${window.location.origin}/pay/${slug}`
    try {
      await navigator.clipboard.writeText(url)
      setNotice(`Copied ${url}`)
    } catch {
      window.prompt('Copy this payment link:', url)
    }
  }

  return (
    <>
      <PageHeader
        title="Payment Links"
        description="Create and manage reusable payment links."
        action={
          <button className="primary-button" onClick={() => { setError(''); setShowModal(true) }}>
            <Plus size={16} /> Create payment link
          </button>
        }
      />

      {notice && (
        <div role="status" className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      {loadError && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}

      <div className="panel">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Your payment links</h3>
            <p className="mt-1 text-sm text-slate-500">Create a link, share it and collect payments.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {totalCount} {totalCount === 1 ? 'link' : 'links'}
          </span>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">Loading payment links...</div>
        ) : links.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
              <Link2 size={26} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">No payment links yet</h3>
            <p className="mt-2 text-sm text-slate-500">Create your first reusable payment link.</p>
            <button className="primary-button mt-5" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Create payment link
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                    <th className="py-3 pr-4">Payment link</th>
                    <th className="px-4 py-3">Amount limits</th>
                    <th className="px-4 py-3">Payments</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map(link => (
                    <tr key={link.id} className="border-b border-slate-50">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-800">{link.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{link.description || 'No description'}</p>
                        <a
                          href={`/pay/${link.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-700 hover:underline"
                        >
                          /pay/{link.slug} <ExternalLink size={12} />
                        </a>
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        {link.minAmount != null || link.maxAmount != null
                          ? `KSh ${link.minAmount ?? 0} – ${link.maxAmount ?? 'No limit'}`
                          : 'Open amount'}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{link.payments}</td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          link.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {link.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4">
                        <div className="flex justify-end gap-2">
                          <button title="Copy link" onClick={() => void handleCopy(link.slug)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                            <Copy size={16} />
                          </button>
                          <button title={link.status === 'Active' ? 'Deactivate link' : 'Activate link'} onClick={() => void handleToggle(link)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                            <Power size={16} />
                          </button>
                          <button title="Delete link" onClick={() => void handleDelete(link.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => void loadLinks(page - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => void loadLinks(page + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create payment link</h3>
                <p className="mt-1 text-sm text-slate-500">Set up a reusable payment link.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Link title</label>
                <input required minLength={2} maxLength={80} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Sunday Offering" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                <textarea maxLength={400} value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Tell customers what they are paying for..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-800">Amount limits (optional)</p>
                <p className="mb-3 text-xs text-slate-500">Payers choose how much to pay. You can set minimum or maximum limits.</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Minimum (KSh)</label>
                    <input type="number" min="1" step="1" value={minAmount} onChange={e => setMinAmount(e.target.value)} placeholder="No minimum" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Maximum (KSh)</label>
                    <input type="number" min="1" step="1" value={maxAmount} onChange={e => setMaxAmount(e.target.value)} placeholder="No maximum" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
                  </div>
                </div>
              </div>

              {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="primary-button">
                  {submitting ? 'Creating...' : 'Create link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
