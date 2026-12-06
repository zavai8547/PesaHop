import { Banknote } from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

export default function WithdrawalsPage() {
  return (
    <SectionPage title="Withdrawals" description="Review payout requests and settlement history.">
      <div className="panel">
        <div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Banknote size={22} /></div><div><h3 className="font-bold text-slate-900">Withdrawal management</h3><p className="text-sm text-slate-500">Your withdrawal requests will be displayed here.</p></div></div>
        <div className="mt-8 rounded-xl border border-dashed border-slate-200 p-8 text-center"><p className="font-semibold text-slate-700">No withdrawal requests</p><p className="mt-1 text-sm text-slate-500">There are no withdrawal records to display.</p></div>
      </div>
    </SectionPage>
  )
}
