import { useState } from 'react'
import { Copy, Link2, Plus, Power, Trash2, X } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import {
  createPaymentLink,
  deletePaymentLink,
  getPaymentLinks,
  updatePaymentLinkStatus,
} from '../../services/paymentLinks'
import type { PaymentLink } from '../../types/paymentLink'

export default function PaymentLinksPage() {
  const [links, setLinks] = useState<PaymentLink[]>(() => getPaymentLinks())
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [error, setError] = useState('')

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const min = minAmount ? Number(minAmount) : undefined
    const max = maxAmount ? Number(maxAmount) : undefined

    if (min !== undefined && (!Number.isFinite(min) || min <= 0)) {
      setError('Minimum amount must be greater than zero.')
      return
    }

    if (max !== undefined && (!Number.isFinite(max) || max <= 0)) {
      setError('Maximum amount must be greater than zero.')
      return
    }

    if (min !== undefined && max !== undefined && min > max) {
      setError('Minimum amount cannot exceed maximum amount.')
      return
    }

    createPaymentLink({
      title: title.trim(),
      description: description.trim(),
      minAmount: min,
      maxAmount: max,
    })

    setLinks(getPaymentLinks())
    setTitle('')
    setDescription('')
    setMinAmount('')
    setMaxAmount('')
    setShowModal(false)
  }

  function handleToggle(id: string) {
    updatePaymentLinkStatus(id)
    setLinks(getPaymentLinks())
  }

  function handleDelete(id: string) {
    if (!window.confirm('Delete this payment link?')) return
    deletePaymentLink(id)
    setLinks(getPaymentLinks())
  }

  async function handleCopy(slug: string) {
    const url = `${window.location.origin}/pay/${slug}`

    try {
      await navigator.clipboard.writeText(url)
      alert('Payment link copied.')
    } catch {
      alert(`Copy this payment link: ${url}`)
    }
  }

  return (
    <>
      <PageHeader
        title="Payment Links"
        description="Create and manage reusable payment links."
        action={
          <button className="primary-button" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Create payment link
          </button>
        }
      />

      <div className="panel">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Your payment links</h3>
            <p className="mt-1 text-sm text-slate-500">Create a link, share it and collect payments.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {links.length} links
          </span>
        </div>

        {links.length === 0 ? (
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
                      <p className="mt-1 text-xs text-emerald-700">/pay/{link.slug}</p>
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {link.minAmount !== undefined || link.maxAmount !== undefined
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
                        <button title="Copy link" onClick={() => handleCopy(link.slug)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                          <Copy size={16} />
                        </button>
                        <button title="Activate or deactivate" onClick={() => handleToggle(link.id)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                          <Power size={16} />
                        </button>
                        <button title="Delete link" onClick={() => handleDelete(link.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Link title</label>
                <input required maxLength={80} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Sunday Offering" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Tell customers what they are paying for..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-800">Amount limits (optional)</p>
                <p className="mb-3 text-xs text-slate-500">Payers choose how much to pay. You can set minimum or maximum limits.</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Minimum (KSh)</label>
                    <input type="number" min="1" value={minAmount} onChange={e => setMinAmount(e.target.value)} placeholder="No minimum" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Maximum (KSh)</label>
                    <input type="number" min="1" value={maxAmount} onChange={e => setMaxAmount(e.target.value)} placeholder="No maximum" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
                  </div>
                </div>
              </div>

              {error && <p className="text-sm text-rose-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="primary-button">Create link</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
