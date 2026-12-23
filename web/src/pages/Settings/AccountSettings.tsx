import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  getNotificationPreferences, saveNotificationPreferences, updateBusinessProfile,
  type BusinessProfile, type NotificationPreferences,
} from '../../services/settings'

const fields: [keyof BusinessProfile, string][] = [
  ['fullName', 'Full name'], ['businessName', 'Business name'],
  ['businessDescription', 'Business description'], ['businessEmail', 'Business email'],
  ['businessPhone', 'Business phone'], ['businessLocation', 'Business location'],
  ['businessWebsite', 'Business website'],
]
const preferences: [keyof NotificationPreferences, string][] = [
  ['paymentReceived', 'Payment received'], ['paymentFailed', 'Payment failed'],
  ['withdrawalUpdates', 'Withdrawal updates'], ['paymentLinkActivity', 'Payment link activity'],
  ['securityAlerts', 'Security alerts'], ['productAnnouncements', 'Product announcements'],
]
const emptyProfile: BusinessProfile = {
  fullName: '', businessName: '', businessDescription: '', businessEmail: '',
  businessPhone: '', businessLocation: '', businessWebsite: '',
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.'
}
export default function AccountSettings() {
  const { user, refreshProfile } = useAuth()
  const [profile, setProfile] = useState<BusinessProfile>({ ...emptyProfile, fullName: user?.fullName ?? "", businessName: user?.businessName ?? "", businessDescription: user?.businessDescription ?? "", businessEmail: user?.businessEmail ?? "", businessPhone: user?.businessPhone ?? "", businessLocation: user?.businessLocation ?? "", businessWebsite: user?.businessWebsite ?? "" })
  const [notifications, setNotifications] = useState<NotificationPreferences | null>(null)
  const [profileFeedback, setProfileFeedback] = useState('')
  const [notificationFeedback, setNotificationFeedback] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingNotifications, setSavingNotifications] = useState(false)

  useEffect(() => {
    let active = true
    getNotificationPreferences().then(value => {
      if (active) setNotifications(value)
    }).catch((error: unknown) => {
      if (active) setNotificationFeedback(errorMessage(error))
    })
    return () => { active = false }
  }, [])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileFeedback('')
    try {
      const result = await updateBusinessProfile(profile)
      setProfile({
        fullName: result.fullName, businessName: result.businessName,
        businessDescription: result.businessDescription ?? "", businessEmail: result.businessEmail ?? "",
        businessPhone: result.businessPhone ?? "", businessLocation: result.businessLocation ?? "",
        businessWebsite: result.businessWebsite ?? "",
      })
      await refreshProfile()
      setProfileFeedback('Profile saved.')
    } catch (error) {
      setProfileFeedback(errorMessage(error))
    } finally {
      setSavingProfile(false)
    }
  }
  async function saveNotifications() {
    if (!notifications) return
    setSavingNotifications(true)
    setNotificationFeedback('')
    try {
      setNotifications(await saveNotificationPreferences(notifications))
      setNotificationFeedback('Notification preferences saved.')
    } catch (error) {
      setNotificationFeedback(errorMessage(error))
    } finally {
      setSavingNotifications(false)
    }
  }
  return <>
    <section className="panel">
      <h3 className="font-bold text-slate-900">Account information</h3>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {[
          ['Email address', user?.email], ['Phone number', user?.phoneNumber],
          ['Account status', user?.status],
          ['Account created', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-KE') : ''],
        ].map(([label, value]) => <div key={label}>
          <dt className="text-sm text-slate-500">{label}</dt>
          <dd className="font-medium">{value || 'Not available'}</dd>
        </div>)}
      </dl>
      <p className="mt-3 text-sm text-slate-500">Account email and phone changes require verification and are currently unavailable.</p>
    </section>
    <section className="panel">
      <h3 className="font-bold text-slate-900">Business profile</h3>
      <form onSubmit={saveProfile} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label]) => <label key={key} className="form-label">{label}
            <input className="form-input" value={profile[key]} onChange={e => setProfile({ ...profile, [key]: e.target.value })}
              type={key === 'businessEmail' ? 'email' : key === 'businessPhone' ? 'tel' : 'text'}
              maxLength={key === 'businessDescription' ? 1000 : 254}
              required={key === 'fullName' || key === 'businessName'} />
          </label>)}
        </div>
        <button className="primary-button" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save profile'}</button>
        {profileFeedback && <p role="status" className="text-sm">{profileFeedback}</p>}
      </form>
    </section>
    <section className="panel">
      <h3 className="font-bold text-slate-900">Notifications</h3>
      {notifications && <div className="mt-4 space-y-3">
        {preferences.map(([key, label]) => <label key={key} className="flex items-center justify-between gap-4">
          {label}<input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={notifications[key]}
            onChange={e => setNotifications({ ...notifications, [key]: e.target.checked })} />
        </label>)}
        <button className="primary-button" disabled={savingNotifications} onClick={() => void saveNotifications()}>Save preferences</button>
      </div>}
      {!notifications && !notificationFeedback && <p role="status">Loading preferences…</p>}
      {notificationFeedback && <p role="status" className="mt-3 text-sm">{notificationFeedback}</p>}
    </section>
  </>
}
