import type { ReactNode } from 'react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-16">
        <Link to="/" className="flex w-fit items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1D35] text-lg font-black text-[#C5A15A]">P</div>
          <span className="text-xl font-extrabold text-[#0B1D35]">PesaHop<span className="text-[#C5A15A]">.</span></span>
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#0B1D35]">
              <ArrowLeft size={15} /> Back to home
            </Link>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1D35]">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>

            <div className="mt-8">{children}</div>

            {footer && <div className="mt-7 text-center text-sm text-slate-500">{footer}</div>}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">© {new Date().getFullYear()} PesaHop. All rights reserved.</p>
      </section>

      <aside className="relative hidden overflow-hidden bg-[#0B1D35] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#C5A15A]/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#E0C17E]">
            <ShieldCheck size={15} /> PAYMENT COLLECTION, SIMPLIFIED
          </div>
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-4xl font-extrabold leading-tight">Make collecting payments a simpler part of doing business.</h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-slate-300">
            Manage payment links, send customer requests and keep your collection activity organised in one place.
          </p>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm font-semibold text-[#E0C17E]">One platform. Clearer collections.</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">Designed for businesses, organisations and independent sellers.</p>
          </div>
        </div>

        <p className="relative text-xs text-slate-500">PesaHop · Payment collection platform</p>
      </aside>
    </main>
  )
}
