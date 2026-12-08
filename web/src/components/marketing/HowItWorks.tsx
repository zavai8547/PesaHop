import { ArrowRight, Link2, Send, Wallet } from 'lucide-react'

const steps = [
  { number: '01', icon: Link2, title: 'Create your account', description: 'Register and set up your business profile on PesaHop.' },
  { number: '02', icon: Send, title: 'Request a payment', description: 'Create a payment link or send a direct payment request to your customer.' },
  { number: '03', icon: Wallet, title: 'Track your collections', description: 'Monitor payment activity and manage your collections from your dashboard.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#F7F9FC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A43]">Getting started</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B1D35] sm:text-4xl">Start collecting in three steps</h2>
          <p className="mt-5 leading-7 text-slate-600">A straightforward process from account creation to payment tracking.</p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map(({ number, icon: Icon, title, description }, index) => (
            <div key={number} className="relative rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black text-slate-100">{number}</span>
                <div className="rounded-xl bg-[#0B1D35] p-3 text-[#E0C17E]"><Icon size={22} /></div>
              </div>
              <h3 className="mt-7 text-lg font-bold text-[#0B1D35]">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
              {index !== 2 && <ArrowRight className="absolute -right-6 top-1/2 hidden text-[#C5A15A] md:block" size={24} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
