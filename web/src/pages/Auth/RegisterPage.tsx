import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../services/api'

const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password.length < 12) {
      setError('Your password must contain at least 12 characters.')
      return
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must contain uppercase letters, lowercase letters, and at least one number.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    const compactPhone = phone.trim().replace(/[\s-]/g, '')
    if (!KENYAN_PHONE_REGEX.test(compactPhone)) {
      setError('Enter a valid Kenyan mobile number, for example 0712345678 or 0112345678.')
      return
    }

    if (!acceptedTerms) {
      setError('You must accept the Terms and Privacy Policy to continue.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        phoneNumber: compactPhone,
        password,
        acceptTerms: acceptedTerms,
      })
      navigate('/login', {
        replace: true,
        state: {
          email: email.trim(),
          notice: 'Account created successfully! Please log in to continue.',
        },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to create your account right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Join PesaHop and start organising your business payment collections."
      footer={<>Already have an account? <Link to="/login" className="font-bold text-[#A17B36] hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          id="fullName"
          label="Full name"
          placeholder="Your full name"
          value={fullName}
          onChange={setFullName}
          autoComplete="name"
        />

        <AuthInput
          id="businessName"
          label="Business or organisation name"
          placeholder="Your business name"
          value={businessName}
          onChange={setBusinessName}
          autoComplete="organization"
        />

        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />

        <AuthInput
          id="phone"
          label="Mobile number"
          type="tel"
          placeholder="0712345678"
          value={phone}
          onChange={setPhone}
          autoComplete="tel"
        />

        <PasswordInput
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />

        <p className="-mt-2 text-xs text-slate-400">Use at least 12 characters with uppercase, lowercase, and a number.</p>

        <PasswordInput
          id="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        <label className="flex items-start gap-3 text-xs leading-5 text-slate-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0B1D35]"
          />
          <span>I agree to the <a href="/terms" className="font-semibold text-[#A17B36] hover:underline">Terms of Service</a> and <a href="/privacy" className="font-semibold text-[#A17B36] hover:underline">Privacy Policy</a>.</span>
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="primary-button w-full py-3.5">
          {submitting ? 'Creating account...' : 'Create account'}
        </button>

        <p className="text-center text-xs leading-5 text-slate-400">By creating an account, you agree to provide accurate information about yourself and your business.</p>
      </form>
    </AuthLayout>
  )
}
