import { ArrowUpRight, BarChart3, CreditCard, Link2, Smartphone } from 'lucide-react'

const features = [
  { icon: Link2, title: 'Payment links', description: 'Create reusable payment links and share them with customers through WhatsApp, SMS or social media.' },
  { icon: Smartphone, title: 'Direct payment requests', description: 'Send payment requests to customers using their mobile number and the supported payment channels.' },
  { icon: BarChart3, title: 'Collection tracking', description: 'See your payment activity, monitor transaction statuses and understand your collections.' },
  { icon: CreditCard, title: 'Multiple payment methods', description: 'Give customers convenient payment options, including supported mobile money and card payments.' },
]

export default function Features() {
  return (
    <section id="features" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A43]">Everything in one place</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B1D35] sm:text-4xl">A simpler way to collect payments</h2>
          <p className="mt-5 leading-7 text-slate-600">Tools designed to help you request, receive and keep track of payments without unnecessary complexity.</p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-[#C5A15A] hover:shadow-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1D35] text-[#E0C17E]"><Icon size={22} /></div>
              <h3 className="mt-6 text-lg font-bold text-[#0B1D35]">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
              <div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#A17B36]">Explore feature <ArrowUpRight size={14} /></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
