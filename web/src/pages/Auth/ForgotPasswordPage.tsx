import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import { requestPasswordReset } from '../../services/authService'
import { ApiError } from '../../services/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    setSubmitting(true)

    try {
      const response = await requestPasswordReset(email.trim())
      setMessage(response.message)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to submit password reset request right now.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter the email address associated with your account to receive password reset instructions."
      footer={<Link to="/login" className="font-bold text-[#A17B36] hover:underline">Back to login</Link>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />

        {message && (
          <div role="status" className="space-y-2 rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
            <p>{message}</p>
            <p>
              Have a reset token?{' '}
              <Link to="/reset-password" className="font-bold underline">
                Reset your password
              </Link>
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="primary-button w-full py-3.5">
          {submitting ? 'Sending...' : 'Continue'}
        </button>
      </form>
    </AuthLayout>
  )
}
