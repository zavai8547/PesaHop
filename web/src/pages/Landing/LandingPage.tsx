import Navbar from '../../components/marketing/Navbar'
import Hero from '../../components/marketing/Hero'
import Features from '../../components/marketing/Features'
import HowItWorks from '../../components/marketing/HowItWorks'
import Pricing from '../../components/marketing/Pricing'
import CallToAction from '../../components/marketing/CallToAction'
import Footer from '../../components/marketing/Footer'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <CallToAction />
      <Footer />
    </main>
  )
}
