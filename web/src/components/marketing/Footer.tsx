import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-[#071426] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="sm:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5A15A] text-lg font-black text-[#0B1D35]">P</div>
            <span className="text-xl font-extrabold">PesaHop<span className="text-[#C5A15A]">.</span></span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">A payment collection platform designed to help businesses request and track customer payments.</p>
        </div>

        <div>
          <h3 className="text-sm font-bold">Platform</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how-it-works" className="hover:text-white">How it works</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold">Account</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
            <Link to="/login" className="hover:text-white">Log in</Link>
            <Link to="/register" className="hover:text-white">Create account</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} PesaHop. All rights reserved.</p>
          <p>Payment services are subject to provider availability and applicable terms.</p>
        </div>
      </div>
    </footer>
  )
}
