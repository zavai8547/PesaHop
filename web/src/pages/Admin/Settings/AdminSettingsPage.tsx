import { useEffect, useState } from 'react'
import { Bell, Globe, LockKeyhole, Save, ShieldCheck } from 'lucide-react'
import { ApiError } from '../../../services/api'
import {
  fetchPlatformSettings,
  resetPlatformSettings,
  updatePlatformSettings,
  type UpdatePlatformSettingsPayload,
} from '../../../services/admin/adminApiService'

const defaults: UpdatePlatformSettingsPayload = {
  platformName: 'PesaHop',
  supportEmail: 'support@pesahop.example',
  timezone: 'Africa/Nairobi',
  maintenanceMode: false,
  newMerchantRegistration: true,
  adminMfaRequired: true,
  loginAlerts: true,
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<UpdatePlatformSettingsPayload>(defaults)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchPlatformSettings()
      .then((data) => {
        if (!active) return
        setSettings({
          platformName: data.platformName,
          supportEmail: data.supportEmail,
          timezone: data.timezone,
          maintenanceMode: data.maintenanceMode,
          newMerchantRegistration: data.newMerchantRegistration,
          adminMfaRequired: data.adminMfaRequired,
          loginAlerts: data.loginAlerts,
        })
        setUpdatedAt(data.updatedAt)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load platform settings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function update<K extends keyof UpdatePlatformSettingsPayload>(
    key: K,
    value: UpdatePlatformSettingsPayload[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }))
    setSavedMessage('')
    setError('')
  }

  async function save() {
    setSaving(true)
    setSavedMessage('')
    setError('')
    try {
      const data = await updatePlatformSettings({
        ...settings,
        platformName: settings.platformName.trim(),
        supportEmail: settings.supportEmail.trim(),
      })
      setSettings({
        platformName: data.platformName,
        supportEmail: data.supportEmail,
        timezone: data.timezone,
        maintenanceMode: data.maintenanceMode,
        newMerchantRegistration: data.newMerchantRegistration,
        adminMfaRequired: data.adminMfaRequired,
        loginAlerts: data.loginAlerts,
      })
      setUpdatedAt(data.updatedAt)
      setSavedMessage('Platform settings saved to MySQL.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save platform settings.')
    } finally {
      setSaving(false)
    }
  }

  async function reset() {
    if (!window.confirm('Reset all platform settings to defaults?')) return
    setSaving(true)
    setSavedMessage('')
    setError('')
    try {
      const data = await resetPlatformSettings()
      setSettings({
        platformName: data.platformName,
        supportEmail: data.supportEmail,
        timezone: data.timezone,
        maintenanceMode: data.maintenanceMode,
        newMerchantRegistration: data.newMerchantRegistration,
        adminMfaRequired: data.adminMfaRequired,
        loginAlerts: data.loginAlerts,
      })
      setUpdatedAt(data.updatedAt)
      setSavedMessage('Platform settings reset to defaults.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reset platform settings.')
    } finally {
      setSaving(false)
    }
  }

  const switches: {
    key: keyof Pick<
      UpdatePlatformSettingsPayload,
      'maintenanceMode' | 'newMerchantRegistration' | 'adminMfaRequired' | 'loginAlerts'
    >
    title: string
    description: string
  }[] = [
    { key: 'maintenanceMode', title: 'Maintenance mode', description: 'Flag indicating the platform is undergoing scheduled maintenance.' },
    { key: 'newMerchantRegistration', title: 'Merchant registration', description: 'Enforced by POST /api/v1/auth/register — disabling this blocks new merchant sign-ups.' },
    { key: 'adminMfaRequired', title: 'Require admin MFA', description: 'Policy flag indicating multi-factor authentication is required for admin accounts.' },
    { key: 'loginAlerts', title: 'Admin login alerts', description: 'Policy flag for administrator sign-in alert notifications.' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure global platform settings persisted in MySQL.
          {updatedAt ? ` Last updated ${new Date(updatedAt).toLocaleString('en-KE')}.` : ''}
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading platform settings...
        </div>
      ) : (
        <>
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
                <input
                  value={settings.platformName}
                  maxLength={80}
                  onChange={(event) => update('platformName', event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Support email</span>
                <input
                  type="email"
                  maxLength={254}
                  value={settings.supportEmail}
                  onChange={(event) => update('supportEmail', event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Timezone</span>
                <select
                  value={settings.timezone}
                  onChange={(event) => update('timezone', event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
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
                <p className="text-sm text-slate-500">Global access controls and operational flags.</p>
              </div>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {switches.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.title}</p>
                    <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[item.key]}
                    onClick={() => update(item.key, !settings[item.key])}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${settings[item.key] ? 'bg-emerald-600' : 'bg-slate-300'}`}
                  >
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
                <h2 className="font-semibold text-slate-900">Operational security</h2>
                <p className="text-sm text-slate-500">Controls enforced across the administration API.</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Role-based authorization enforced on every /api/v1/admin endpoint.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Suspended accounts immediately have active refresh tokens revoked.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Merchant registration flag is checked on POST /api/v1/auth/register.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Provider credentials and secrets remain strictly outside the frontend.</li>
            </ul>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => void save()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Save size={16} /> {saving ? 'Saving...' : 'Save settings'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void reset()}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Reset defaults
            </button>
            {savedMessage && <span role="status" className="text-sm font-medium text-emerald-700">{savedMessage}</span>}
          </div>
        </>
      )}
    </div>
  )
}
