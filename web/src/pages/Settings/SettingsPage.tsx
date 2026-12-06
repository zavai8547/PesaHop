import { useState } from 'react'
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

type BusinessSettings = {
  businessName: string
  email: string
  phone: string
}

type NotificationSettings = {
  paymentSuccess: boolean
  paymentFailed: boolean
  withdrawalUpdates: boolean
  lowTokenBalance: boolean
}

const SETTINGS_KEY = 'pesahop-business-settings'
const NOTIFICATIONS_KEY = 'pesahop-notification-settings'

const defaultBusiness: BusinessSettings = {
  businessName: '',
  email: '',
  phone: '',
}

const defaultNotifications: NotificationSettings = {
  paymentSuccess: true,
  paymentFailed: true,
  withdrawalUpdates: true,
  lowTokenBalance: true,
}

function loadBusinessSettings(): BusinessSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    return saved ? { ...defaultBusiness, ...JSON.parse(saved) } : defaultBusiness
  } catch {
    return defaultBusiness
  }
}

function loadNotificationSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem(NOTIFICATIONS_KEY)
    return saved
      ? { ...defaultNotifications, ...JSON.parse(saved) }
      : defaultNotifications
  } catch {
    return defaultNotifications
  }
}

export default function SettingsPage() {
  const [business, setBusiness] = useState<BusinessSettings>(loadBusinessSettings)
  const [notifications, setNotifications] =
    useState<NotificationSettings>(loadNotificationSettings)

  const [businessMessage, setBusinessMessage] = useState('')
  const [notificationMessage, setNotificationMessage] = useState('')
  const [securityMessage, setSecurityMessage] = useState('')
  const [payoutMessage, setPayoutMessage] = useState('')

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [payoutMethod, setPayoutMethod] = useState<'M-Pesa' | 'Bank'>('M-Pesa')
  const [payoutName, setPayoutName] = useState('')
  const [payoutDestination, setPayoutDestination] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  function saveBusiness() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(business))
    setBusinessMessage('Business profile saved on this device.')
  }

  function saveNotifications() {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
    setNotificationMessage('Notification preferences saved on this device.')
  }

  function handlePasswordChange() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setSecurityMessage('Complete all password fields first.')
      return
    }

    if (newPassword.length < 12) {
      setSecurityMessage('The new password must contain at least 12 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setSecurityMessage('The new passwords do not match.')
      return
    }

    setSecurityMessage(
      'Preview only. Password changes require backend authentication.',
    )
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  function previewPayoutDetails() {
    if (!payoutName.trim() || !payoutDestination.trim()) {
      setPayoutMessage('Enter the account holder name and destination details.')
      return
    }

    setPayoutMessage(
      'Details validated for preview only. They have not been saved or used for payouts.',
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
              Business name
              <input
                className="form-input"
                value={business.businessName}
                onChange={(event) =>
                  setBusiness({ ...business, businessName: event.target.value })
                }
                placeholder="Your business name"
              />
            </label>

            <label className="form-label">
              Contact email
              <input
                className="form-input"
                type="email"
                value={business.email}
                onChange={(event) =>
                  setBusiness({ ...business, email: event.target.value })
                }
                placeholder="you@example.com"
              />
            </label>

            <label className="form-label">
              Phone number
              <input
                className="form-input"
                type="tel"
                value={business.phone}
                onChange={(event) =>
                  setBusiness({ ...business, phone: event.target.value })
                }
                placeholder="+254 7XX XXX XXX"
              />
            </label>

            <label className="form-label">
              Country
              <input className="form-input" value="Kenya" readOnly />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="primary-button" onClick={saveBusiness}>
              <Save size={16} />
              Save profile
            </button>
            {businessMessage && (
              <p className="text-sm text-emerald-700">{businessMessage}</p>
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
              <input className="form-input" value="KES — Kenyan Shilling" readOnly />
            </label>
            <label className="form-label">
              Time zone
              <input className="form-input" value="Africa/Nairobi (EAT)" readOnly />
            </label>
            <label className="form-label">
              Date format
              <input className="form-input" value="DD/MM/YYYY" readOnly />
            </label>
            <label className="form-label">
              Country
              <input className="form-input" value="Kenya" readOnly />
            </label>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Regional settings are currently fixed for this Kenya-focused demo.
          </p>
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

          <div className="mt-6 divide-y divide-slate-100">
            {(
              [
                ['paymentSuccess', 'Successful payments', 'When a customer completes a payment.'],
                ['paymentFailed', 'Failed payments', 'When a payment attempt fails.'],
                ['withdrawalUpdates', 'Withdrawal updates', 'When a withdrawal is processed or changes status.'],
                ['lowTokenBalance', 'Low token balance', 'When your available service tokens are running low.'],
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

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="primary-button" onClick={saveNotifications}>
              <Save size={16} />
              Save preferences
            </button>
            {notificationMessage && (
              <p className="text-sm text-emerald-700">{notificationMessage}</p>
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
                Account protection settings and password management.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Two-factor authentication
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Require an additional verification step when signing in.
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                className="h-5 w-5 accent-emerald-600"
                checked={twoFactorEnabled}
                onChange={(event) => {
                  setTwoFactorEnabled(event.target.checked)
                  setSecurityMessage(
                    'Demo preference changed. Two-factor authentication is not active.',
                  )
                }}
              />
              {twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </label>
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
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="primary-button" onClick={handlePasswordChange}>
                <LockKeyhole size={16} />
                Change password
              </button>
              {securityMessage && (
                <p className="text-sm text-slate-500">{securityMessage}</p>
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
            Demo only: payout details are kept in temporary page state and are
            not saved. No withdrawal or bank transfer is initiated.
          </p>
        </section>

        <p className="text-xs text-slate-400">
          Business profile and notification preferences are stored locally in
          this browser. These settings are not yet synchronized with a PesaHop
          account or backend.
        </p>
      </div>
    </SectionPage>
  )
}
