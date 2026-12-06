import { Settings } from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

export default function SettingsPage() {
  return (
    <SectionPage title="Settings" description="Manage your business profile and platform preferences.">
      <div className="panel max-w-3xl">
        <div className="flex items-center gap-3"><div className="rounded-xl bg-slate-100 p-3 text-slate-700"><Settings size={22} /></div><div><h3 className="font-bold text-slate-900">Business profile</h3><p className="text-sm text-slate-500">Your account configuration will live here.</p></div></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <label className="form-label">Business name<input className="form-input" placeholder="Your business name" /></label>
          <label className="form-label">Contact email<input className="form-input" type="email" placeholder="you@example.com" /></label>
          <label className="form-label">Phone number<input className="form-input" placeholder="+254 7XX XXX XXX" /></label>
          <label className="form-label">Country<input className="form-input" value="Kenya" readOnly /></label>
        </div>
        <p className="mt-5 text-xs text-slate-400">Settings are currently a visual preview and are not saved.</p>
      </div>
    </SectionPage>
  )
}
