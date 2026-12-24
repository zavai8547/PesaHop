import { ShieldAlert } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const ADMIN_ROLES = new Set([
  'SuperAdmin',
  'Admin',
  'FinanceAdmin',
  'SupportAdmin',
  'ComplianceAdmin',
  'TechnicalAdmin',
])

export default function AdminRoute() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#0B1D35] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Checking administrator access...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!user || !ADMIN_ROLES.has(user.role)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert size={24} />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0B1D35]">Administrator access required</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your account ({user?.email}) has the <strong>{user?.role}</strong> role and cannot access the PesaHop administration portal.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link to="/dashboard" className="primary-button">
              Go to merchant portal
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return <Outlet />
}
