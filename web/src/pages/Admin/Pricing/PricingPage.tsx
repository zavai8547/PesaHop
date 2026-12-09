import { useState } from 'react'
import { AlertCircle, Coins, Save } from 'lucide-react'

type FeeDraft = {
  name: string
  percentage: string
  fixedAmount: string
}

const STORAGE_KEY = 'pesahop_admin_pricing_draft_v1'

function readDraft(): FeeDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as FeeDraft
  } catch {
    // Fall back to empty draft.
  }
  return { name: 'Standard merchant fee', percentage: '', fixedAmount: '' }
}

export default function PricingPage() {
  const [draft, setDraft] = useState<FeeDraft>(readDraft)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function update(field: keyof FeeDraft, value: string) {
    setDraft(current => ({ ...current, [field]: value }))
    setSaved(false)
    setError('')
  }

  function saveDraft() {
    const percentage = Number(draft.percentage)
    const fixedAmount = Number(draft.fixedAmount)

    if (!draft.name.trim()) {
      setError('Enter a fee profile name.')
      return
    }
    if (draft.percentage.trim() === '' || !Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      setError('Enter a percentage between 0 and 100.')
      return
    }
    if (draft.fixedAmount.trim() === '' || !Number.isFinite(fixedAmount) || fixedAmount < 0) {
      setError('Enter a fixed fee of zero or more.')
      return
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          DEMO PRICING
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Pricing & fees</h1>
        <p className="mt-1 text-sm text-slate-500">Review token pricing and prepare fee profiles.</p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Draft values are saved only in this browser. They do not change merchant charges, payment calculations,
        or live transactions. Final provider costs and platform fees still need to be confirmed.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-50 p-2 text-violet-700"><Coins size={21} /></div>
            <div>
              <p className="text-sm text-slate-500">Service token price</p>
              <p className="text-2xl font-bold text-slate-900">KSh 1.00 <span className="text-sm font-medium text-slate-500">/ token</span></p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">Current product rule: 1 token represents KSh 1 in prepaid PesaHop service credit.</p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Fee collection model</p>
          <p className="mt-2 text-xl font-bold text-slate-900">Collector pays fees</p>
          <p className="mt-2 text-sm text-slate-600">The merchant or fundraiser collecting a payment bears the configured processing fee.</p>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Create a draft fee profile</h2>
        <p className="mt-1 text-sm text-slate-500">Use this to model a possible platform fee. It is not active.</p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Profile name</span>
            <input value={draft.name} onChange={event => update('name', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Standard merchant fee" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Percentage fee (%)</span>
            <input type="number" min="0" max="100" step="0.01" value={draft.percentage} onChange={event => update('percentage', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Not configured" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Fixed fee (KSh)</span>
            <input type="number" min="0" step="0.01" value={draft.fixedAmount} onChange={event => update('fixedAmount', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Not configured" />
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {saved && <p className="mt-3 text-sm font-medium text-emerald-700">Draft saved in this browser. It has not been activated.</p>}

        <button type="button" onClick={saveDraft} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <Save size={16} /> Save draft
        </button>
      </section>

      <div className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-slate-500" />
        <p>Do not set production fees until provider charges, taxes, settlement costs, refunds, and the customer-facing fee disclosure have been reviewed.</p>
      </div>
    </div>
  )
}
