import { useState } from 'react'
import { Bell, Globe, LockKeyhole, Save, ShieldCheck } from 'lucide-react'

type Settings = {
  platformName: string
  supportEmail: string
  timezone: string
  maintenanceMode: boolean
  newMerchantRegistration: boolean
  adminMfaRequired: boolean
  loginAlerts: boolean
}

const STORAGE_KEY = 'pesahop_admin_settings_demo_v1'

const defaults: Settings = {
  platformName: 'PesaHop',
  supportEmail: 'support@pesahop.example',
  timezone: 'Africa/Nairobi',
  maintenanceMode: false,
  newMerchantRegistration: true,
  adminMfaRequired: true,
  loginAlerts: true,
}

function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return { ...defaults, ...JSON.parse(saved) as Partial<Settings> }
  } catch {
    // Use defaults if local storage is unavailable or invalid.
  }
  return defaults
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [saved, setSaved] = useState(false)

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings(current => ({ ...current, [key]: value }))
    setSaved(false)
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setSaved(true)
  }

  function reset() {
    setSettings(defaults)
    localStorage.removeItem(STORAGE_KEY)
    setSaved(false)
  }

  const switches: { key: keyof Pick<Settings, 'maintenanceMode' | 'newMerchantRegistration' | 'adminMfaRequired' | 'loginAlerts'>; title: string; description: string }[] = [
    { key: 'maintenanceMode', title: 'Maintenance mode', description: 'Display a maintenance state to users. This demo switch does not affect the live platform.' },
    { key: 'newMerchantRegistration', title: 'Merchant registration', description: 'Whether new merchants may register. Backend enforcement is not connected.' },
    { key: 'adminMfaRequired', title: 'Require admin MFA', description: 'Production admin access should require multi-factor authentication.' },
    { key: 'loginAlerts', title: 'Admin login alerts', description: 'Prepare notifications for administrator sign-in events.' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <span className="mb-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">DEMO SETTINGS</span>
        <h1 className="text-2xl font-bold text-slate-900">Admin settings</h1>
        <p className="mt-1 text-sm text-slate-500">Configure the platform settings interface.</p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Changes are saved in this browser only. They do not change production configuration, authentication,
        merchant access, notifications, or maintenance mode.
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-700"><Globe size={20} /></div>
          <div>
            <h2 className="font-semibold text-slate-900">General settings</h2>
            <p className="text-sm text-slate-500">Basic platform identity and regional preferences.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Platform name</span>
            <input value={settings.platformName} onChange={event => update('platformName', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Support email</span>
            <input type="email" value={settings.supportEmail} onChange={event => update('supportEmail', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Timezone</span>
            <select value={settings.timezone} onChange={event => update('timezone', event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">
              <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
              <option value="UTC">UTC</option>
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-violet-50 p-2 text-violet-700"><LockKeyhole size={20} /></div>
          <div>
            <h2 className="font-semibold text-slate-900">Access & security</h2>
            <p className="text-sm text-slate-500">Security controls planned for the production admin portal.</p>
          </div>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {switches.map(item => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-slate-800">{item.title}</p>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">{item.description}</p>
              </div>
              <button type="button" role="switch" aria-checked={settings[item.key]} onClick={() => update(item.key, !settings[item.key])} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${settings[item.key] ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${settings[item.key] ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Bell size={20} /></div>
          <div>
            <h2 className="font-semibold text-slate-900">Operational security reminders</h2>
            <p className="text-sm text-slate-500">Production requirements to implement in the API.</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-slate-600">
          <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Enforce role-based authorization on every protected endpoint.</li>
          <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Require MFA for administrator accounts.</li>
          <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Record sensitive actions in a protected server-side audit log.</li>
          <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Keep provider credentials and secrets outside the frontend.</li>
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <Save size={16} /> Save demo settings
        </button>
        <button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Reset defaults
        </button>
        {saved && <span className="text-sm font-medium text-emerald-700">Saved in this browser.</span>}
      </div>
    </div>
  )
}
