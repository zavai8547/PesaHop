import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CallToAction() {
  return (
    <section className="bg-[#0B1D35] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Ready to simplify how you collect payments?</h2>
        <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-300">Create your PesaHop account and bring your payment collection activity into one place.</p>
        <Link to="/register" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#C5A15A] px-7 py-4 text-sm font-bold text-[#0B1D35] transition hover:bg-[#E0C17E]">
          Create your free account <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  )
}
