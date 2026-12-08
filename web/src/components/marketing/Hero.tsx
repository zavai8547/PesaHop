import { ArrowRight, CheckCircle2, Link2, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0B1D35]">
      <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#C5A15A]/10 blur-3xl" />
      <div className="absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#E0C17E]">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            SIMPLE PAYMENT COLLECTION
          </div>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Collect payments. <span className="text-[#E0C17E]">Move your business forward.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Make it easier for customers to pay you. Create payment links, send payment requests and keep track of your collections from one place.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C5A15A] px-7 py-4 text-sm font-bold text-[#0B1D35] transition hover:bg-[#E0C17E]">
              Get started for free <ArrowRight size={17} />
            </Link>
            <a href="#how-it-works" className="rounded-lg border border-white/20 px-7 py-4 text-center text-sm font-semibold text-white transition hover:bg-white/10">
              See how it works
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-300">
            <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Easy setup</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Payment tracking</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Built for businesses</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="rounded-2xl border border-white/10 bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-medium text-slate-500">Collection overview</p>
                <p className="mt-1 text-lg font-bold text-[#0B1D35]">Your payments, organised</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Smartphone size={22} /></div>
            </div>

            <div className="mt-6 rounded-xl bg-[#0B1D35] p-5 text-white">
              <p className="text-xs text-slate-300">Payment link preview</p>
              <p className="mt-2 text-2xl font-bold">School fees</p>
              <p className="mt-1 text-sm text-slate-300">Make a payment using your preferred method</p>
              <div className="mt-5 flex items-center justify-between rounded-lg bg-white/10 p-3">
                <span className="text-xs text-slate-300">pesahop.com/pay/school-fees</span>
                <Link2 size={17} className="text-[#E0C17E]" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs text-slate-500">Payment methods</p>
                <p className="mt-2 font-bold text-[#0B1D35]">M-Pesa</p>
                <p className="text-xs text-slate-500">Cards</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs text-slate-500">Payment tracking</p>
                <p className="mt-2 font-bold text-emerald-600">Organised</p>
                <p className="text-xs text-slate-500">In one dashboard</p>
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">Illustrative product preview</p>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:block">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><CheckCircle2 size={20} /></div>
              <div><p className="text-xs font-bold text-[#0B1D35]">Stay organised</p><p className="text-xs text-slate-500">Track your collections</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
