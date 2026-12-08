import { Check } from 'lucide-react'

const items = [
  'Create reusable payment links',
  'Send direct payment requests',
  'Track your transactions',
  'Manage your collection activity',
]

export default function Pricing() {
  return (
    <section id="pricing" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-5 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A43]">Straightforward pricing</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B1D35] sm:text-4xl">Get started without a subscription</h2>
          <p className="mt-5 leading-7 text-slate-600">PesaHop is designed around prepaid usage credits. Review the applicable fees before making a payment request.</p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 p-8 shadow-sm sm:p-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-[#B18A43]">PAY-AS-YOU-USE</p>
              <h3 className="mt-2 text-2xl font-extrabold text-[#0B1D35]">Usage-based credits</h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">Purchase credits when you need them and use them for eligible payment initiation actions.</p>
            </div>
            <div className="rounded-xl bg-[#F7F9FC] px-5 py-4">
              <p className="text-xs text-slate-500">Current planned credit value</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B1D35]">KES 1 <span className="text-sm font-medium text-slate-500">/ credit</span></p>
            </div>
          </div>

          <div className="my-7 border-t border-slate-100" />
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => <div key={item} className="flex items-center gap-3 text-sm text-slate-700"><Check size={17} className="shrink-0 text-emerald-600" />{item}</div>)}
          </div>
          <p className="mt-7 rounded-lg bg-amber-50 p-4 text-xs leading-6 text-amber-800">Payment processing fees may apply separately. Final credit rules, provider charges and transaction fees will be displayed before launch.</p>
        </div>
      </div>
    </section>
  )
}
