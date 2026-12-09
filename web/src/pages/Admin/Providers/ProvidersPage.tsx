import { useState } from 'react'
import { Activity, CreditCard, RefreshCw, ShieldCheck, Smartphone, ToggleLeft, ToggleRight } from 'lucide-react'

type Provider = {
  id: string
  name: string
  description: string
  methods: string[]
  environment: 'Not connected' | 'Sandbox preview'
  enabled: boolean
}

const initialProviders: Provider[] = [
  {
    id: 'payhero',
    name: 'PayHero',
    description: 'Primary payment provider adapter',
    methods: ['M-Pesa STK Push', 'M-Pesa payments'],
    environment: 'Not connected',
    enabled: true,
  },
  {
    id: 'cloud-or',
    name: 'Cloud OR',
    description: 'Potential fallback payment provider',
    methods: ['Airtel Money', 'Card payments'],
    environment: 'Not connected',
    enabled: false,
  },
  {
    id: 'card',
    name: 'Card processing',
    description: 'Card payment capability placeholder',
    methods: ['Visa', 'Mastercard'],
    environment: 'Not connected',
    enabled: false,
  },
]

export default function ProvidersPage() {
  const [providers, setProviders] = useState(initialProviders)

  function toggleProvider(id: string) {
    setProviders(current =>
      current.map(provider =>
        provider.id === id ? { ...provider, enabled: !provider.enabled } : provider,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            DEMO CONFIGURATION
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Payment providers</h1>
          <p className="mt-1 text-sm text-slate-500">Manage the provider adapters planned for PesaHop.</p>
        </div>
        <button
          type="button"
          onClick={() => setProviders(initialProviders)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} /> Reset demo
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        These are configuration previews only. No provider credentials are stored, no API connection is made,
        and switching a provider here does not route real payments.
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {providers.map(provider => (
          <section key={provider.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                {provider.id === 'card' ? <CreditCard size={21} /> : <Smartphone size={21} />}
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {provider.environment}
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-slate-900">{provider.name}</h2>
            <p className="mt-1 min-h-10 text-sm text-slate-500">{provider.description}</p>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Payment methods</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {provider.methods.map(method => (
                  <span key={method} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {method}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <p className="text-sm font-medium text-slate-800">Demo enabled</p>
                <p className="text-xs text-slate-500">No live routing</p>
              </div>
              <button
                type="button"
                onClick={() => toggleProvider(provider.id)}
                aria-label={`${provider.enabled ? 'Disable' : 'Enable'} ${provider.name} demo setting`}
                className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
              >
                {provider.enabled
                  ? <ToggleRight size={30} className="text-emerald-600" />
                  : <ToggleLeft size={30} />}
              </button>
            </div>
          </section>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-700"><Activity size={20} /></div>
          <div>
            <h2 className="font-semibold text-slate-900">Provider health monitoring</h2>
            <p className="text-sm text-slate-500">Live health checks will appear here after backend integration.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {['API availability', 'Webhook delivery', 'Settlement reconciliation'].map(item => (
            <div key={item} className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-medium text-slate-700">{item}</p>
              <p className="mt-1 text-xs text-slate-500">Not monitored</p>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={14} /> Provider secrets must be stored securely on the backend, never in this frontend.
        </p>
      </section>
    </div>
  )
}
