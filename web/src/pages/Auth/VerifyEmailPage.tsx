import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import { resendVerificationEmail, verifyEmailToken } from '../../services/authService'
import { ApiError } from '../../services/api'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [token, setToken] = useState(searchParams.get('token') ?? '')
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (token.trim().length < 16) {
      setError('Enter the verification token from your email.')
      return
    }

    setVerifying(true)
    try {
      const response = await verifyEmailToken(token.trim())
      navigate('/login', {
        replace: true,
        state: { notice: response.message },
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to verify your email right now.')
    } finally {
      setVerifying(false)
    }
  }

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!email.trim()) {
      setError('Enter your email address to resend a verification link.')
      return
    }

    setResending(true)
    try {
      const response = await resendVerificationEmail(email.trim())
      setNotice(response.message)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to resend verification email right now.')
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      description="Confirm your email address using the token sent to your inbox."
      footer={<Link to="/login" className="font-bold text-[#A17B36] hover:underline">Back to login</Link>}
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <AuthInput
          id="token"
          label="Verification token"
          placeholder="Paste your verification token"
          value={token}
          onChange={setToken}
          autoComplete="one-time-code"
        />

        {notice && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
            {notice}
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={verifying} className="primary-button w-full py-3.5">
          {verifying ? 'Verifying...' : 'Verify email'}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="mb-3 text-xs font-semibold text-slate-600">Need a new verification link?</p>
        <form onSubmit={handleResend} className="space-y-3">
          <AuthInput
            id="resendEmail"
            label="Email address"
            type="email"
            placeholder="merchant@example.com"
            value={email}
            onChange={setEmail}
            autoComplete="email"
          />
          <button
            type="submit"
            disabled={resending}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {resending ? 'Sending...' : 'Resend verification email'}
          </button>
        </form>
      </div>
    </AuthLayout>
  )
}
