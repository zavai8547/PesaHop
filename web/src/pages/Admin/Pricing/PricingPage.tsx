import { useEffect, useState } from 'react'
import { ArrowDownToLine, Coins, Percent, Plus, Save, Trash2 } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  fetchAdminPricing,
  fetchWithdrawalFeeBands,
  updateAdminPricing,
  updateWithdrawalFeeBands,
  type WithdrawalFeeBandInput,
} from '../../../services/admin/adminApiService'

type EditableBand = {
  key: string
  method: 'M-Pesa' | 'Bank'
  minAmount: string
  maxAmount: string
  providerCost: string
  platformFee: string
  isActive: boolean
}

const formatKes = (value: number) =>
  `KES ${value.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

export default function PricingPage() {
  const [name, setName] = useState('Standard merchant fee')
  const [collectionFeeEnabled, setCollectionFeeEnabled] = useState(false)
  const [percentageFee, setPercentageFee] = useState('0')
  const [fixedFeeKes, setFixedFeeKes] = useState('0')
  const [tokenPriceKes, setTokenPriceKes] = useState('1')
  const [collectorPaysFees, setCollectorPaysFees] = useState(true)

  const [bands, setBands] = useState<EditableBand[]>([])

  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingBands, setSavingBands] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [bandsMessage, setBandsMessage] = useState('')
  const [bandsError, setBandsError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([fetchAdminPricing(), fetchWithdrawalFeeBands()])
      .then(([profile, loadedBands]) => {
        if (!active) return
        setName(profile.name)
        setCollectionFeeEnabled(profile.collectionFeeEnabled)
        setPercentageFee(String(profile.percentageFee))
        setFixedFeeKes(String(profile.fixedFeeKes))
        setTokenPriceKes(String(profile.tokenPriceKes))
        setCollectorPaysFees(profile.collectorPaysFees)
        setBands(
          loadedBands.map((b, idx) => ({
            key: `band-${b.id}-${idx}`,
            method: b.method === 'Bank' ? 'Bank' : 'M-Pesa',
            minAmount: String(b.minAmount),
            maxAmount: String(b.maxAmount),
            providerCost: String(b.providerCost),
            platformFee: String(b.platformFee),
            isActive: b.isActive,
          })),
        )
      })
      .catch((err: unknown) => {
        if (!active) return
        setProfileError(err instanceof ApiError ? err.message : 'Unable to load pricing settings.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const pctValue = Number(percentageFee) || 0
  const fixedValue = Number(fixedFeeKes) || 0
  const tokenPriceValue = Number(tokenPriceKes) || 1
  const samplePayment = 1000
  const sampleFee = collectionFeeEnabled
    ? Math.min(samplePayment - 0.01, (samplePayment * pctValue) / 100 + fixedValue)
    : 0

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    setProfileMessage('')
    setProfileError('')

    const pct = Number(percentageFee)
    const fixed = Number(fixedFeeKes)
    const tokenPrice = Number(tokenPriceKes)

    if (name.trim().length < 2) {
      setProfileError('Enter a fee profile name (at least 2 characters).')
      return
    }
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setProfileError('Enter a percentage fee between 0 and 100.')
      return
    }
    if (!Number.isFinite(fixed) || fixed < 0) {
      setProfileError('Enter a fixed fee of zero or more.')
      return
    }
    if (!Number.isFinite(tokenPrice) || tokenPrice < 0.01) {
      setProfileError('Token price must be greater than zero.')
      return
    }

    setSavingProfile(true)
    try {
      const updated = await updateAdminPricing({
        name: name.trim(),
        collectionFeeEnabled,
        percentageFee: pct,
        fixedFeeKes: fixed,
        tokenPriceKes: tokenPrice,
        collectorPaysFees,
      })
      setName(updated.name)
      setCollectionFeeEnabled(updated.collectionFeeEnabled)
      setPercentageFee(String(updated.percentageFee))
      setFixedFeeKes(String(updated.fixedFeeKes))
      setTokenPriceKes(String(updated.tokenPriceKes))
      setCollectorPaysFees(updated.collectorPaysFees)
      setProfileMessage('Token and collection fee settings saved and active immediately.')
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : 'Unable to save fee profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  function updateBandField<K extends keyof EditableBand>(key: string, field: K, value: EditableBand[K]) {
    setBands((current) =>
      current.map((b) => (b.key === key ? { ...b, [field]: value } : b)),
    )
    setBandsMessage('')
    setBandsError('')
  }

  function addBand(method: 'M-Pesa' | 'Bank') {
    setBands((current) => [
      ...current,
      {
        key: `new-${crypto.randomUUID()}`,
        method,
        minAmount: '100',
        maxAmount: '1000',
        providerCost: '0',
        platformFee: '0',
        isActive: true,
      },
    ])
    setBandsMessage('')
    setBandsError('')
  }

  function removeBand(key: string) {
    setBands((current) => current.filter((b) => b.key !== key))
    setBandsMessage('')
    setBandsError('')
  }

  async function saveBands(event: React.FormEvent) {
    event.preventDefault()
    setBandsMessage('')
    setBandsError('')

    if (bands.length === 0) {
      setBandsError('Keep at least one withdrawal fee band.')
      return
    }

    const payload: WithdrawalFeeBandInput[] = []
    for (const row of bands) {
      const minAmount = Number(row.minAmount)
      const maxAmount = Number(row.maxAmount)
      const providerCost = Number(row.providerCost)
      const platformFee = Number(row.platformFee)

      if (
        !Number.isFinite(minAmount) ||
        !Number.isFinite(maxAmount) ||
        !Number.isFinite(providerCost) ||
        !Number.isFinite(platformFee)
      ) {
        setBandsError('All band amounts and fees must be valid numbers.')
        return
      }
      if (minAmount < 0 || maxAmount < minAmount) {
        setBandsError(`Invalid ${row.method} range: ${minAmount} to ${maxAmount}.`)
        return
      }
      if (providerCost < 0 || platformFee < 0) {
        setBandsError('Provider cost and platform fee cannot be negative.')
        return
      }

      payload.push({
        method: row.method,
        minAmount,
        maxAmount,
        providerCost,
        platformFee,
        isActive: row.isActive,
      })
    }

    setSavingBands(true)
    try {
      const saved = await updateWithdrawalFeeBands(payload)
      setBands(
        saved.map((b, idx) => ({
          key: `band-${b.id}-${idx}`,
          method: b.method === 'Bank' ? 'Bank' : 'M-Pesa',
          minAmount: String(b.minAmount),
          maxAmount: String(b.maxAmount),
          providerCost: String(b.providerCost),
          platformFee: String(b.platformFee),
          isActive: b.isActive,
        })),
      )
      setBandsMessage('Withdrawal fee bands saved. New quotes and payouts use these rates immediately.')
    } catch (err) {
      setBandsError(err instanceof ApiError ? err.message : 'Unable to save withdrawal fee bands.')
    } finally {
      setSavingBands(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pricing & fees</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure all three PesaHop revenue streams without redeploying the app.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-50 p-2 text-violet-700">
              <Coins size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">1. Service tokens</p>
              <p className="text-xl font-bold text-slate-900">
                {formatKes(tokenPriceValue)} <span className="text-xs font-medium text-slate-500">/ prompt</span>
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">Applied immediately to token purchases.</p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`rounded-lg p-2 ${collectionFeeEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              <Percent size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">2. Collection fee</p>
              <p className="text-xl font-bold text-slate-900">
                {collectionFeeEnabled ? `${pctValue}%` : 'OFF'}
                {collectionFeeEnabled && fixedValue > 0 && (
                  <span className="text-xs font-medium text-slate-500"> + {formatKes(fixedValue)}</span>
                )}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            On a {formatKes(samplePayment)} collection: fee is{' '}
            <strong className="text-slate-700">{formatKes(sampleFee)}</strong>{' '}
            (merchant receives {formatKes(samplePayment - sampleFee)}).
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <ArrowDownToLine size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">3. Withdrawal fee</p>
              <p className="text-xl font-bold text-slate-900">
                {bands.filter((b) => b.isActive).length} active bands
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Total fee = provider cost (e.g. Safaricom) + PesaHop fee.
          </p>
        </section>
      </div>

      {/* Tokens & Collection Fee Form */}
      <form onSubmit={(e) => void saveProfile(e)} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Token & collection fee settings</h2>
            <p className="mt-1 text-sm text-slate-500">
              Turn collection fees on or off anytime (for example during user acquisition promos).
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
            <input
              type="checkbox"
              checked={collectionFeeEnabled}
              disabled={loading}
              onChange={(event) => {
                setCollectionFeeEnabled(event.target.checked)
                setProfileMessage('')
              }}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-semibold text-slate-800">
              {collectionFeeEnabled ? 'Collection fee ON' : 'Collection fee OFF'}
            </span>
          </label>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Profile name</span>
            <input
              value={name}
              disabled={loading}
              onChange={(event) => {
                setName(event.target.value)
                setProfileMessage('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Collection percentage (%)
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={percentageFee}
              disabled={loading}
              onChange={(event) => {
                setPercentageFee(event.target.value)
                setProfileMessage('')
              }}
              placeholder="e.g. 0.8 or 3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Fixed collection fee (KES)
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={fixedFeeKes}
              disabled={loading}
              onChange={(event) => {
                setFixedFeeKes(event.target.value)
                setProfileMessage('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Token price (KES / prompt)
            </span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={tokenPriceKes}
              disabled={loading}
              onChange={(event) => {
                setTokenPriceKes(event.target.value)
                setProfileMessage('')
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </label>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={collectorPaysFees}
            disabled={loading}
            onChange={(event) => {
              setCollectorPaysFees(event.target.checked)
              setProfileMessage('')
            }}
            className="h-4 w-4 rounded border-slate-300"
          />
          Merchant / collector pays processing fees
        </label>

        {profileError && <p className="mt-3 text-sm text-red-600">{profileError}</p>}
        {profileMessage && <p className="mt-3 text-sm font-medium text-emerald-700">{profileMessage}</p>}

        <button
          type="submit"
          disabled={loading || savingProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Save size={16} /> {savingProfile ? 'Saving...' : 'Save token & collection settings'}
        </button>
      </form>

      {/* Withdrawal Fee Bands Form */}
      <form onSubmit={(e) => void saveBands(e)} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Withdrawal fee bands</h2>
            <p className="mt-1 text-sm text-slate-500">
              Update Safaricom / Bank payout costs and your platform fee per band. The total charged to merchants is calculated automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => addBand('M-Pesa')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus size={14} /> Add M-Pesa band
            </button>
            <button
              type="button"
              onClick={() => addBand('Bank')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus size={14} /> Add Bank band
            </button>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="pb-3 pr-3 font-semibold">Method</th>
                <th className="pb-3 pr-3 font-semibold">Min (KES)</th>
                <th className="pb-3 pr-3 font-semibold">Max (KES)</th>
                <th className="pb-3 pr-3 font-semibold">Provider cost</th>
                <th className="pb-3 pr-3 font-semibold">PesaHop fee</th>
                <th className="pb-3 pr-3 font-semibold">Total charged</th>
                <th className="pb-3 pr-3 font-semibold">Active</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bands.map((band) => {
                const total = (Number(band.providerCost) || 0) + (Number(band.platformFee) || 0)
                return (
                  <tr key={band.key}>
                    <td className="py-3 pr-3">
                      <select
                        value={band.method}
                        onChange={(e) => updateBandField(band.key, 'method', e.target.value as 'M-Pesa' | 'Bank')}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                      >
                        <option value="M-Pesa">M-Pesa</option>
                        <option value="Bank">Bank</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min="0"
                        max="500000"
                        step="0.01"
                        value={band.minAmount}
                        onChange={(e) => updateBandField(band.key, 'minAmount', e.target.value)}
                        className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min="0.01"
                        max="500000"
                        step="0.01"
                        value={band.maxAmount}
                        onChange={(e) => updateBandField(band.key, 'maxAmount', e.target.value)}
                        className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={band.providerCost}
                        onChange={(e) => updateBandField(band.key, 'providerCost', e.target.value)}
                        className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={band.platformFee}
                        onChange={(e) => updateBandField(band.key, 'platformFee', e.target.value)}
                        className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="py-3 pr-3 font-semibold tabular-nums text-emerald-700">
                      {formatKes(total)}
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        checked={band.isActive}
                        onChange={(e) => updateBandField(band.key, 'isActive', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeBand(band.key)}
                        className="inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove band"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {!loading && bands.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-slate-400">
                    No withdrawal fee bands configured yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {bandsError && <p className="mt-4 text-sm text-red-600">{bandsError}</p>}
        {bandsMessage && <p className="mt-4 text-sm font-medium text-emerald-700">{bandsMessage}</p>}

        <button
          type="submit"
          disabled={loading || savingBands}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Save size={16} /> {savingBands ? 'Saving bands...' : 'Save withdrawal fee bands'}
        </button>
      </form>
    </div>
  )
}
