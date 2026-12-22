import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import { resetPassword } from '../../services/authService'
import { ApiError } from '../../services/api'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [token, setToken] = useState(searchParams.get('token') ?? '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (newPassword.length < 12) {
      setError('Your password must contain at least 12 characters.')
      return
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Password must contain uppercase letters, lowercase letters, and at least one number.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const response = await resetPassword({
        token: token.trim(),
        newPassword,
      })
      navigate('/login', {
        replace: true,
        state: { notice: response.message },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to reset your password right now.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your reset token and choose a strong new password."
      footer={<Link to="/login" className="font-bold text-[#A17B36] hover:underline">Back to login</Link>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          id="token"
          label="Reset token"
          placeholder="Paste your reset token"
          value={token}
          onChange={setToken}
          autoComplete="one-time-code"
        />

        <PasswordInput
          id="newPassword"
          label="New password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
        />

        <p className="-mt-2 text-xs text-slate-400">Use at least 12 characters with uppercase, lowercase, and a number.</p>

        <PasswordInput
          id="confirmPassword"
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="primary-button w-full py-3.5">
          {submitting ? 'Resetting...' : 'Reset password'}
        </button>
      </form>
    </AuthLayout>
  )
}
