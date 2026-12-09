import { Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import AdminLayout from './components/admin/layout/AdminLayout'

import LandingPage from './pages/Landing/LandingPage'
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'

import DashboardPage from './pages/Dashboard/DashboardPage'
import PaymentLinksPage from './pages/PaymentLinks/PaymentLinksPage'
import CheckoutPage from './pages/PaymentLinks/CheckoutPage'
import DirectRequestsPage from './pages/DirectRequests/DirectRequestsPage'
import TransactionsPage from './pages/Transactions/TransactionsPage'
import WalletPage from './pages/Wallet/WalletPage'
import TokensPage from './pages/Tokens/TokensPage'
import WithdrawalsPage from './pages/Withdrawals/WithdrawalsPage'
import SettingsPage from './pages/Settings/SettingsPage'

import AdminOverviewPage from './pages/Admin/Overview/AdminOverviewPage'
import AdminModulePage from './pages/Admin/AdminModulePage'

const adminModules = [
  'merchants',
  'transactions',
  'withdrawals',
  'wallets',
  'tokens',
  'verification',
  'providers',
  'pricing',
  'reports',
  'audit-logs',
  'users',
  'settings',
]

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/pay/:slug" element={<CheckoutPage />} />

      {/* Merchant portal */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/payment-links" element={<PaymentLinksPage />} />
        <Route path="/direct-requests" element={<DirectRequestsPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/tokens" element={<TokensPage />} />
        <Route path="/withdrawals" element={<WithdrawalsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Administration portal */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverviewPage />} />

        {adminModules.map((module) => (
          <Route
            key={module}
            path={module}
            element={<AdminModulePage />}
          />
        ))}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
