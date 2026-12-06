import { ArrowDownToLine, Wallet } from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

export default function WalletPage() {
  return (
    <SectionPage title="Wallet" description="View your balance and wallet activity.">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl bg-slate-900 p-7 text-white">
          <div className="flex items-center gap-2 text-sm text-slate-300"><Wallet size={18} /> Available balance</div>
          <p className="mt-5 text-3xl font-bold">KES 86,420.00</p>
          <p className="mt-2 text-xs text-slate-400">Illustrative balance — not real funds.</p>
          <button disabled className="mt-7 flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold text-white opacity-60"><ArrowDownToLine size={16} /> Withdraw funds</button>
        </div>
        <div className="panel"><h3 className="font-bold text-slate-900">Wallet summary</h3><div className="mt-6 space-y-5"><div className="flex justify-between text-sm"><span className="text-slate-500">Pending settlement</span><strong>KES 12,500</strong></div><div className="flex justify-between text-sm"><span className="text-slate-500">Total collected</span><strong>KES 284,650</strong></div><div className="flex justify-between text-sm"><span className="text-slate-500">Withdrawals this month</span><strong>KES 42,000</strong></div></div></div>
      </div>
      <div className="panel mt-6"><h3 className="font-bold text-slate-900">Wallet activity</h3><p className="mt-2 text-sm text-slate-500">Your ledger-backed wallet entries will appear here when the backend is connected.</p></div>
    </SectionPage>
  )
}
