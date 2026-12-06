import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import DashboardPage from './pages/Dashboard/DashboardPage'
import PaymentLinksPage from './pages/PaymentLinks/PaymentLinksPage'
import CheckoutPage from './pages/PaymentLinks/CheckoutPage'
import DirectRequestsPage from './pages/DirectRequests/DirectRequestsPage'
import TransactionsPage from './pages/Transactions/TransactionsPage'
import WalletPage from './pages/Wallet/WalletPage'
import TokensPage from './pages/Tokens/TokensPage'
import WithdrawalsPage from './pages/Withdrawals/WithdrawalsPage'
import SettingsPage from './pages/Settings/SettingsPage'

export default function App() {
  return (
    <Routes>
      <Route path="/pay/:slug" element={<CheckoutPage />} />

      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/payment-links" element={<PaymentLinksPage />} />
        <Route path="/direct-requests" element={<DirectRequestsPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/tokens" element={<TokensPage />} />
        <Route path="/withdrawals" element={<WithdrawalsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
