import { useEffect, useState } from 'react'
import {
  Bell,
  Building2,
  CheckCircle2,
  LockKeyhole,
  Save,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../services/api'
import { changePassword } from '../../services/authService'
import {
  fetchNotificationPreferences,
  updateBusinessProfile,
  updateNotificationPreferences,
  type NotificationPreferences,
  type UpdateBusinessProfilePayload,
} from '../../services/settingsService'

const defaultNotifications: NotificationPreferences = {
  paymentReceived: true,
  paymentFailed: true,
  withdrawalUpdates: true,
  paymentLinkActivity: true,
  securityAlerts: true,
  productAnnouncements: false,
}

export default function SettingsPage() {
  const { user, setUserProfile } = useAuth()

  const [business, setBusiness] = useState<UpdateBusinessProfilePayload>({
    fullName: user?.fullName ?? '',
    businessName: user?.businessName ?? '',
    businessDescription: user?.businessDescription ?? '',
    businessEmail: user?.businessEmail ?? user?.email ?? '',
    businessPhone: user?.businessPhone ?? user?.phoneNumber ?? '',
    businessLocation: user?.businessLocation ?? '',
    businessWebsite: user?.businessWebsite ?? '',
  })

  const [notifications, setNotifications] =
    useState<NotificationPreferences>(defaultNotifications)
  const [loadingPrefs, setLoadingPrefs] = useState(true)

  const [businessMessage, setBusinessMessage] = useState('')
  const [businessError, setBusinessError] = useState('')
  const [savingBusiness, setSavingBusiness] = useState(false)

  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationError, setNotificationError] = useState('')
  const [savingNotifications, setSavingNotifications] = useState(false)

  const [securityMessage, setSecurityMessage] = useState('')
  const [securityError, setSecurityError] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [payoutMessage, setPayoutMessage] = useState('')
  const [payoutMethod, setPayoutMethod] = useState<'M-Pesa' | 'Bank'>('M-Pesa')
  const [payoutName, setPayoutName] = useState('')
  const [payoutDestination, setPayoutDestination] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    let active = true

    fetchNotificationPreferences()
      .then((prefs) => {
        if (active) setNotifications(prefs)
      })
      .catch((err) => {
        if (!active) return
        setNotificationError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load notification preferences.',
        )
      })
      .finally(() => {
        if (active) setLoadingPrefs(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function saveBusiness() {
    setBusinessMessage('')
    setBusinessError('')

    if (business.fullName.trim().length < 2) {
      setBusinessError('Full name must contain at least 2 characters.')
      return
    }
    if (business.businessName.trim().length < 2) {
      setBusinessError('Business name must contain at least 2 characters.')
      return
    }

    setSavingBusiness(true)
    try {
      const updated = await updateBusinessProfile({
        fullName: business.fullName.trim(),
        businessName: business.businessName.trim(),
        businessDescription: business.businessDescription.trim(),
        businessEmail: business.businessEmail.trim(),
        businessPhone: business.businessPhone.trim(),
        businessLocation: business.businessLocation.trim(),
        businessWebsite: business.businessWebsite.trim(),
      })
      setUserProfile(updated)
      setBusiness({
        fullName: updated.fullName,
        businessName: updated.businessName,
        businessDescription: updated.businessDescription ?? '',
        businessEmail: updated.businessEmail ?? '',
        businessPhone: updated.businessPhone ?? '',
        businessLocation: updated.businessLocation ?? '',
        businessWebsite: updated.businessWebsite ?? '',
      })
      setBusinessMessage('Business profile saved.')
    } catch (err) {
      setBusinessError(
        err instanceof ApiError
          ? err.message
          : 'Unable to save business profile.',
      )
    } finally {
      setSavingBusiness(false)
    }
  }

  async function saveNotifications() {
    setNotificationMessage('')
    setNotificationError('')
    setSavingNotifications(true)

    try {
      const saved = await updateNotificationPreferences(notifications)
      setNotifications(saved)
      setNotificationMessage('Notification preferences saved.')
    } catch (err) {
      setNotificationError(
        err instanceof ApiError
          ? err.message
          : 'Unable to save notification preferences.',
      )
    } finally {
      setSavingNotifications(false)
    }
  }

  async function handlePasswordChange() {
    setSecurityMessage('')
    setSecurityError('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setSecurityError('Complete all password fields first.')
      return
    }

    if (newPassword.length < 12) {
      setSecurityError('The new password must contain at least 12 characters.')
      return
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setSecurityError('Password must contain uppercase letters, lowercase letters, and at least one number.')
      return
    }

    if (newPassword !== confirmPassword) {
      setSecurityError('The new passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setSecurityMessage('Password updated successfully. Other sessions have been signed out.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setSecurityError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update password right now.',
      )
    } finally {
      setSavingPassword(false)
    }
  }

  function previewPayoutDetails() {
    if (!payoutName.trim() || !payoutDestination.trim()) {
      setPayoutMessage('Enter the account holder name and destination details.')
      return
    }

    setPayoutMessage(
      'Details validated for preview only. Payout account verification will be connected with the withdrawals API.',
    )
  }

  return (
    <SectionPage
      title="Settings"
      description="Manage your business profile, preferences, notifications and account security."
    >
      <div className="space-y-6">
        <section className="panel">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Building2 size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Business profile</h3>
              <p className="text-sm text-slate-500">
                Information associated with your PesaHop account.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="form-label">
              Account owner name
              <input
                className="form-input"
                maxLength={100}
                value={business.fullName}
                onChange={(event) =>
                  setBusiness({ ...business, fullName: event.target.value })
                }
                placeholder="Your full name"
              />
            </label>

            <label className="form-label">
              Business name
              <input
                className="form-input"
                maxLength={120}
                value={business.businessName}
                onChange={(event) =>
                  setBusiness({ ...business, businessName: event.target.value })
                }
                placeholder="Your business name"
              />
            </label>

            <label className="form-label">
              Business contact email
              <input
                className="form-input"
                type="email"
                maxLength={254}
                value={business.businessEmail}
                onChange={(event) =>
                  setBusiness({ ...business, businessEmail: event.target.value })
                }
                placeholder="hello@business.example"
              />
            </label>

            <label className="form-label">
              Business phone number
              <input
                className="form-input"
                type="tel"
                maxLength={32}
                value={business.businessPhone}
                onChange={(event) =>
                  setBusiness({ ...business, businessPhone: event.target.value })
                }
                placeholder="+254 7XX XXX XXX"
              />
            </label>

            <label className="form-label">
              Location
              <input
                className="form-input"
                maxLength={200}
                value={business.businessLocation}
                onChange={(event) =>
                  setBusiness({ ...business, businessLocation: event.target.value })
                }
                placeholder="e.g. Nairobi, Kenya"
              />
            </label>

            <label className="form-label">
              Website (optional)
              <input
                className="form-input"
                type="url"
                maxLength={254}
                value={business.businessWebsite}
                onChange={(event) =>
                  setBusiness({ ...business, businessWebsite: event.target.value })
                }
                placeholder="https://yourbusiness.example"
              />
            </label>

            <label className="form-label sm:col-span-2">
              Business description
              <textarea
                className="form-input min-h-24 resize-y"
                maxLength={1000}
                value={business.businessDescription}
                onChange={(event) =>
                  setBusiness({ ...business, businessDescription: event.target.value })
                }
                placeholder="Briefly describe your business or organization..."
              />
            </label>

            <label className="form-label">
              Login email (read-only)
              <input className="form-input bg-slate-50" value={user?.email ?? ''} readOnly />
            </label>

            <label className="form-label">
              Country
              <input className="form-input bg-slate-50" value="Kenya" readOnly />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              className="primary-button"
              onClick={() => void saveBusiness()}
              disabled={savingBusiness}
            >
              <Save size={16} />
              {savingBusiness ? 'Saving...' : 'Save profile'}
            </button>
            {businessMessage && (
              <p role="status" className="text-sm text-emerald-700">{businessMessage}</p>
            )}
            {businessError && (
              <p role="alert" className="text-sm text-rose-600">{businessError}</p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Building2 size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Regional preferences</h3>
              <p className="text-sm text-slate-500">
                Your default currency and regional settings.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="form-label">
              Currency
              <input className="form-input bg-slate-50" value="KES — Kenyan Shilling" readOnly />
            </label>
            <label className="form-label">
              Time zone
              <input className="form-input bg-slate-50" value="Africa/Nairobi (EAT)" readOnly />
            </label>
            <label className="form-label">
              Date format
              <input className="form-input bg-slate-50" value="DD/MM/YYYY" readOnly />
            </label>
            <label className="form-label">
              Country
              <input className="form-input bg-slate-50" value="Kenya" readOnly />
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Bell size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Notifications</h3>
              <p className="text-sm text-slate-500">
                Choose which account events you want to receive updates about.
              </p>
            </div>
          </div>

          {loadingPrefs ? (
            <p className="mt-6 text-sm text-slate-500">Loading notification preferences...</p>
          ) : (
            <div className="mt-6 divide-y divide-slate-100">
              {(
                [
                  ['paymentReceived', 'Payment received', 'When a customer completes a payment.'],
                  ['paymentFailed', 'Failed payments', 'When a payment attempt fails.'],
                  ['withdrawalUpdates', 'Withdrawal updates', 'When a withdrawal is processed or changes status.'],
                  ['paymentLinkActivity', 'Payment link activity', 'When customers pay through your payment links.'],
                  ['securityAlerts', 'Security alerts', 'Sign-ins, password changes and sensitive account updates.'],
                  ['productAnnouncements', 'Product announcements', 'New PesaHop features and platform updates.'],
                ] as const
              ).map(([key, title, description]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between gap-4 py-4"
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      {title}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {description}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-emerald-600"
                    checked={notifications[key]}
                    onChange={(event) =>
                      setNotifications({
                        ...notifications,
                        [key]: event.target.checked,
                      })
                    }
                  />
                </label>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              className="primary-button"
              onClick={() => void saveNotifications()}
              disabled={savingNotifications || loadingPrefs}
            >
              <Save size={16} />
              {savingNotifications ? 'Saving...' : 'Save preferences'}
            </button>
            {notificationMessage && (
              <p role="status" className="text-sm text-emerald-700">{notificationMessage}</p>
            )}
            {notificationError && (
              <p role="alert" className="text-sm text-rose-600">{notificationError}</p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Security</h3>
              <p className="text-sm text-slate-500">
                Change your account password. Updating your password signs out all other sessions.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-slate-800">Change password</h4>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="form-label sm:col-span-2">
                Current password
                <input
                  className="form-input"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                />
              </label>
              <label className="form-label">
                New password
                <input
                  className="form-input"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 12 characters"
                />
              </label>
              <label className="form-label">
                Confirm new password
                <input
                  className="form-input"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat new password"
                />
              </label>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Use at least 12 characters with uppercase, lowercase, and at least one number.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                className="primary-button"
                onClick={() => void handlePasswordChange()}
                disabled={savingPassword}
              >
                <LockKeyhole size={16} />
                {savingPassword ? 'Updating...' : 'Change password'}
              </button>
              {securityMessage && (
                <p role="status" className="text-sm text-emerald-700">{securityMessage}</p>
              )}
              {securityError && (
                <p role="alert" className="text-sm text-rose-600">{securityError}</p>
              )}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Wallet size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Payout details</h3>
              <p className="text-sm text-slate-500">
                Preview the destination for future wallet withdrawals.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className="form-label">
              Payout method
              <select
                className="form-input"
                value={payoutMethod}
                onChange={(event) => {
                  setPayoutMethod(event.target.value as 'M-Pesa' | 'Bank')
                  setPayoutDestination('')
                  setPayoutMessage('')
                }}
              >
                <option value="M-Pesa">M-Pesa</option>
                <option value="Bank">Bank account</option>
              </select>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="form-label">
              Account holder name
              <input
                className="form-input"
                value={payoutName}
                onChange={(event) => setPayoutName(event.target.value)}
                placeholder="Full account holder name"
              />
            </label>
            <label className="form-label">
              {payoutMethod === 'M-Pesa' ? 'M-Pesa phone number' : 'Bank account number'}
              <input
                className="form-input"
                value={payoutDestination}
                onChange={(event) => setPayoutDestination(event.target.value)}
                placeholder={
                  payoutMethod === 'M-Pesa'
                    ? '+254 7XX XXX XXX'
                    : 'Enter account number'
                }
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="primary-button" onClick={previewPayoutDetails}>
              <CheckCircle2 size={16} />
              Validate details
            </button>
            {payoutMessage && (
              <p className="text-sm text-slate-500">{payoutMessage}</p>
            )}
          </div>

          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Preview only: payout destination saving and verification will be connected with the withdrawals API.
          </p>
        </section>
      </div>
    </SectionPage>
  )
}
