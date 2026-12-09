import { useLocation } from 'react-router-dom'
import { Construction } from 'lucide-react'

const modules: Record<string, { title: string; description: string }> = {
  '/admin/merchants': {
    title: 'Merchant management',
    description: 'Search, review and manage registered merchant accounts.',
  },
  '/admin/transactions': {
    title: 'Transaction monitoring',
    description: 'Monitor platform transactions, payment statuses and failures.',
  },
  '/admin/withdrawals': {
    title: 'Withdrawal management',
    description: 'Review withdrawal requests and monitor payout processing.',
  },
  '/admin/wallets': {
    title: 'Wallet management',
    description: 'Review merchant balances, wallet ledgers and financial movements.',
  },
  '/admin/tokens': {
    title: 'Token management',
    description: 'Manage token packages, allocations and usage.',
  },
  '/admin/verification': {
    title: 'Merchant verification',
    description: 'Review verification submissions and merchant compliance status.',
  },
  '/admin/providers': {
    title: 'Payment providers',
    description: 'Manage payment provider integrations and monitor their availability.',
  },
  '/admin/pricing': {
    title: 'Fees and pricing',
    description: 'Configure platform fees, pricing rules and token packages.',
  },
  '/admin/reports': {
    title: 'Platform reports',
    description: 'Review financial, merchant and operational reports.',
  },
  '/admin/audit-logs': {
    title: 'Audit logs',
    description: 'Review administrative activity and sensitive platform changes.',
  },
  '/admin/users': {
    title: 'Administrator management',
    description: 'Manage administrator accounts, roles and permissions.',
  },
  '/admin/settings': {
    title: 'Platform settings',
    description: 'Manage global platform configuration.',
  },
}

export default function AdminModulePage() {
  const location = useLocation()
  const module = modules[location.pathname]

  if (!module) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Platform administration</p>
        <h1 className="mt-1 text-2xl font-bold text-[#0B1D35] sm:text-3xl">
          {module.title}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{module.description}</p>
      </div>

      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C5A15A]/15 text-[#9B7737]">
          <Construction size={30} />
        </div>
        <h2 className="mt-5 text-lg font-bold text-[#0B1D35]">
          Module under development
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          This section has been added to the administration structure.
          Its functionality will be implemented separately and connected
          to the PesaHop API.
        </p>
        <span className="mt-5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
          Not connected to live data
        </span>
      </div>
    </div>
  )
}

