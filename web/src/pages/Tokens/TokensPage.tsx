import { Coins } from 'lucide-react'
import SectionPage from '../../components/ui/SectionPage'

export default function TokensPage() {
  return (
    <SectionPage title="Service Tokens" description="Manage prepaid credits used to initiate collection services.">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="panel"><div className="flex items-center gap-3 text-emerald-700"><Coins size={23} /><span className="text-sm font-semibold">Available tokens</span></div><p className="mt-5 text-4xl font-bold text-slate-900">2,450</p><p className="mt-2 text-sm text-slate-500">Illustrative balance</p></div>
        <div className="panel"><h3 className="font-bold text-slate-900">Token usage</h3><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><span className="text-slate-500">Payment link creation</span><strong>1 token</strong></div><div className="flex justify-between"><span className="text-slate-500">STK Push initiation</span><strong>1 token</strong></div><div className="flex justify-between"><span className="text-slate-500">Opening or paying a link</span><strong>Free</strong></div></div></div>
      </div>
      <div className="panel mt-6"><h3 className="font-bold text-slate-900">Token history</h3><p className="mt-2 text-sm text-slate-500">Token purchases and usage records will appear here.</p></div>
    </SectionPage>
  )
}
