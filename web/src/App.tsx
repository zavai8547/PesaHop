import { Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import AdminLayout from './components/admin/layout/AdminLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminRoute from './components/auth/AdminRoute'

import LandingPage from './pages/Landing/LandingPage'
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/Auth/ResetPasswordPage'
import VerifyEmailPage from './pages/Auth/VerifyEmailPage'

import DashboardPage from './pages/Dashboard/DashboardPage'
import PaymentLinksPage from './pages/PaymentLinks/PaymentLinksPage'
import CheckoutPage from './pages/PaymentLinks/CheckoutPage'
import DirectRequestsPage from './pages/DirectRequests/DirectRequestsPage'
import TransactionsPage from './pages/Transactions/TransactionsPage'
import WalletPage from './pages/Wallet/WalletPage'
import TokensPage from './pages/Tokens/TokensPage'
import WithdrawalsPage from './pages/Withdrawals/WithdrawalsPage'
import SettingsPage from './pages/Settings/SettingsPage'
import ContactSupportPage from './pages/Support/ContactSupportPage'

import AdminOverviewPage from './pages/Admin/Overview/AdminOverviewPage'
import MerchantsPage from './pages/Admin/Merchants/MerchantsPage'
import AdminTransactionsPage from './pages/Admin/Transactions/TransactionsPage'
import AdminWithdrawalsPage from './pages/Admin/Withdrawals/WithdrawalsPage'
import AdminWalletsPage from './pages/Admin/Wallets/WalletsPage'
import AdminTokensPage from './pages/Admin/Tokens/TokensPage'
import AdminVerificationPage from './pages/Admin/Verification/VerificationPage'
import AdminSupportTicketsPage from './pages/Admin/Support/AdminSupportTicketsPage'
import AdminSupportAnalyticsPage from './pages/Admin/Support/AdminSupportAnalyticsPage'
import AnnouncementsPage from './pages/Admin/Announcements/AnnouncementsPage'
import ProvidersPage from './pages/Admin/Providers/ProvidersPage'
import PricingPage from './pages/Admin/Pricing/PricingPage'
import ReportsPage from './pages/Admin/Reports/ReportsPage'
import AuditLogsPage from './pages/Admin/AuditLogs/AuditLogsPage'
import AdminUsersPage from './pages/Admin/Users/AdminUsersPage'
import AdminSettingsPage from './pages/Admin/Settings/AdminSettingsPage'

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/pay/:slug" element={<CheckoutPage />} />

      {/* Protected merchant portal */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/payment-links" element={<PaymentLinksPage />} />
          <Route path="/direct-requests" element={<DirectRequestsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/tokens" element={<TokensPage />} />
          <Route path="/withdrawals" element={<WithdrawalsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/support" element={<ContactSupportPage />} />
        </Route>
      </Route>

      {/* Protected admin portal */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="merchants" element={<MerchantsPage />} />
          <Route path="transactions" element={<AdminTransactionsPage />} />
          <Route path="withdrawals" element={<AdminWithdrawalsPage />} />
          <Route path="wallets" element={<AdminWalletsPage />} />
          <Route path="tokens" element={<AdminTokensPage />} />
          <Route path="verification" element={<AdminVerificationPage />} />
          <Route path="support-tickets" element={<AdminSupportTicketsPage />} />
          <Route path="support-analytics" element={<AdminSupportAnalyticsPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="providers" element={<ProvidersPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
