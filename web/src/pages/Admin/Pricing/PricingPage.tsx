import { useEffect, useState } from 'react'
import { Coins, Save } from 'lucide-react'
import { ApiError } from '../../../services/api'
import { fetchAdminPricing, updateAdminPricing } from '../../../services/admin/adminApiService'

export default function PricingPage() {
  const [name, setName] = useState('Standard merchant fee')
  const [percentageFee, setPercentageFee] = useState('0')
  const [fixedFeeKes, setFixedFeeKes] = useState('0')
  const [tokenPriceKes, setTokenPriceKes] = useState('1')
  const [collectorPaysFees, setCollectorPaysFees] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchAdminPricing()
      .then((profile) => {
        if (!active) return
        setName(profile.name)
        setPercentageFee(String(profile.percentageFee))
        setFixedFeeKes(String(profile.fixedFeeKes))
        setTokenPriceKes(String(profile.tokenPriceKes))
        setCollectorPaysFees(profile.collectorPaysFees)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load pricing settings.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    setSaved('')
    setError('')

    const pct = Number(percentageFee)
    const fixed = Number(fixedFeeKes)
    const tokenPrice = Number(tokenPriceKes)

    if (name.trim().length < 2) {
      setError('Enter a fee profile name (at least 2 characters).')
      return
    }
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setError('Enter a percentage fee between 0 and 100.')
      return
    }
    if (!Number.isFinite(fixed) || fixed < 0) {
      setError('Enter a fixed fee of zero or more.')
      return
    }
    if (!Number.isFinite(tokenPrice) || tokenPrice < 0.01) {
      setError('Token price must be greater than zero.')
      return
    }

    setSaving(true)
    try {
      const updated = await updateAdminPricing({
        name: name.trim(),
        percentageFee: pct,
        fixedFeeKes: fixed,
        tokenPriceKes: tokenPrice,
        collectorPaysFees,
      })
      setName(updated.name)
      setPercentageFee(String(updated.percentageFee))
      setFixedFeeKes(String(updated.fixedFeeKes))
      setTokenPriceKes(String(updated.tokenPriceKes))
      setCollectorPaysFees(updated.collectorPaysFees)
      setSaved('Fee profile saved.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save fee profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pricing & fees</h1>
        <p className="mt-1 text-sm text-slate-500">Manage service token pricing and platform fee settings.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-50 p-2 text-violet-700">
              <Coins size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Service token price</p>
              <p className="text-2xl font-bold text-slate-900">
                KES {Number(tokenPriceKes || 1).toFixed(2)}{' '}
                <span className="text-sm font-medium text-slate-500">/ token</span>
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">Standard price per prepaid PesaHop service token.</p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Fee collection model</p>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {collectorPaysFees ? 'Collector pays fees' : 'Payer pays fees'}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {collectorPaysFees
              ? 'The merchant collecting a payment covers the processing fee.'
              : 'The customer paying covers the processing fee.'}
          </p>
        </section>
      </div>

      <form onSubmit={(e) => void saveProfile(e)} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Active fee profile</h2>
        <p className="mt-1 text-sm text-slate-500">Configure platform pricing defaults.</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Profile name</span>
            <input
              value={name}
              disabled={loading}
              onChange={(event) => {
                setName(event.target.value)
                setSaved('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Percentage fee (%)</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={percentageFee}
              disabled={loading}
              onChange={(event) => {
                setPercentageFee(event.target.value)
                setSaved('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Fixed fee (KES)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={fixedFeeKes}
              disabled={loading}
              onChange={(event) => {
                setFixedFeeKes(event.target.value)
                setSaved('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Token price (KES)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={tokenPriceKes}
              disabled={loading}
              onChange={(event) => {
                setTokenPriceKes(event.target.value)
                setSaved('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
        </div>

        <label className="mt-5 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={collectorPaysFees}
            disabled={loading}
            onChange={(event) => {
              setCollectorPaysFees(event.target.checked)
              setSaved('')
            }}
            className="h-4 w-4 rounded border-slate-300"
          />
          Merchant / collector pays processing fees
        </label>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {saved && <p className="mt-3 text-sm font-medium text-emerald-700">{saved}</p>}

        <button
          type="submit"
          disabled={loading || saving}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Save size={16} /> {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
