import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1D35] text-lg font-black text-[#C5A15A]">P</div>
          <span className="text-xl font-extrabold tracking-tight text-[#0B1D35]">PesaHop<span className="text-[#C5A15A]">.</span></span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-[#0B1D35]">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-[#0B1D35]">How it works</a>
          <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-[#0B1D35]">Pricing</a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="px-4 py-2 text-sm font-semibold text-[#0B1D35] hover:text-[#C5A15A]">Log in</Link>
          <Link to="/register" className="inline-flex items-center gap-2 rounded-lg bg-[#0B1D35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#122947]">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>

        <button onClick={() => setMenuOpen(!menuOpen)} className="rounded-lg p-2 text-[#0B1D35] md:hidden" aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            <a href="#features" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Features</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">How it works</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">Pricing</a>
            <Link to="/login" className="text-sm font-semibold text-[#0B1D35]">Log in</Link>
            <Link to="/register" className="rounded-lg bg-[#0B1D35] px-5 py-3 text-center text-sm font-bold text-white">Create an account</Link>
          </div>
        </div>
      )}
    </header>
  )
}
