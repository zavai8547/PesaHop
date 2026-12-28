import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, MailWarning, RefreshCw, ShieldCheck } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../services/api'
import { resendAdminMfaCode } from '../../services/authService'
import type { MfaChallengeResponse } from '../../types/auth'

interface LocationState {
  from?: { pathname?: string }
  notice?: string
  email?: string
}

const ADMIN_ROLES = new Set([
  'SuperAdmin',
  'Admin',
  'FinanceAdmin',
  'SupportAdmin',
  'ComplianceAdmin',
  'TechnicalAdmin',
])

export default function LoginPage() {
  const { login, completeMfaLogin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState | null) ?? null

  const [email, setEmail] = useState(state?.email ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [mfaChallenge, setMfaChallenge] = useState<MfaChallengeResponse | null>(null)
  const [mfaCode, setMfaCode] = useState('')
  const [mfaNotice, setMfaNotice] = useState('')
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  function getPostLoginDestination(role: string): string {
    const requested = state?.from?.pathname
    if (requested && requested !== '/login') return requested
    return ADMIN_ROLES.has(role) ? '/admin' : '/dashboard'
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await login({ email: email.trim(), password })
      if (result.mfaRequired) {
        setMfaChallenge(result.challenge)
        setMfaCode('')
        setMfaNotice(result.challenge.message)
        setCooldown(30)
        return
      }

      navigate(getPostLoginDestination(result.user.role), { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to log in right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerifyMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!mfaChallenge) return

    const cleaned = mfaCode.replace(/\D/g, '')
    if (cleaned.length !== 6) {
      setError('Enter the 6-digit verification code sent to your email.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const user = await completeMfaLogin(mfaChallenge.mfaChallengeToken, cleaned)
      navigate(getPostLoginDestination(user.role), { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to verify your code right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResendCode() {
    if (!mfaChallenge || cooldown > 0 || resending) return
    setError('')
    setResending(true)
    try {
      const res = await resendAdminMfaCode(mfaChallenge.mfaChallengeToken)
      setMfaNotice(res.message)
      setCooldown(30)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Could not resend verification code right now.')
      }
    } finally {
      setResending(false)
    }
  }

  function handleBackToCredentials() {
    setMfaChallenge(null)
    setMfaCode('')
    setMfaNotice('')
    setError('')
    setCooldown(0)
  }

  if (mfaChallenge) {
    return (
      <AuthLayout
        title="Verify your sign-in"
        description={`We sent a 6-digit verification code to ${mfaChallenge.maskedEmail}. Enter it below to access the admin portal.`}
        footer={
          <button
            type="button"
            onClick={handleBackToCredentials}
            className="inline-flex items-center gap-1.5 font-bold text-[#A17B36] hover:underline"
          >
            <ArrowLeft size={14} /> Use a different account
          </button>
        }
      >
        <form onSubmit={handleVerifyMfa} className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900">
            <MailWarning size={18} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold text-amber-950">Email taking a moment?</p>
              <p className="mt-0.5">
                Please check your <strong>spam or junk folder</strong> if you don&apos;t see the
                6-digit code in your inbox within a minute.
              </p>
            </div>
          </div>

          {mfaNotice && (
            <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
              {mfaNotice}
            </p>
          )}

          <div>
            <label
              htmlFor="mfaCode"
              className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
            >
              <ShieldCheck size={16} className="text-[#A17B36]" />
              6-digit verification code
            </label>
            <input
              id="mfaCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              placeholder="000000"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.55em] text-[#0B1D35] outline-none transition placeholder:text-slate-300 focus:border-[#C5A15A] focus:ring-2 focus:ring-[#C5A15A]/20"
            />
            <p className="mt-2 text-center text-xs text-slate-500">
              The code expires in {Math.max(1, Math.round(mfaChallenge.expiresIn / 60))} minutes and can only be used once.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || mfaCode.length !== 6}
            className="primary-button w-full py-3.5 disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Verify & log in'}
          </button>

          <button
            type="button"
            onClick={() => void handleResendCode()}
            disabled={cooldown > 0 || resending}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={15} className={resending ? 'animate-spin' : ''} />
            {resending
              ? 'Sending new code...'
              : cooldown > 0
                ? `Resend code in ${cooldown}s`
                : 'Resend 6-digit code'}
          </button>
        </form>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to your PesaHop account to manage your payment collections."
      footer={<>New to PesaHop? <Link to="/register" className="font-bold text-[#A17B36] hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {state?.notice && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
            {state.notice}
          </p>
        )}

        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />

        <div>
          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          <div className="mt-3 text-right">
            <Link to="/forgot-password" className="text-xs font-semibold text-[#A17B36] hover:underline">Forgot password?</Link>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="primary-button w-full py-3.5">
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  )
}
