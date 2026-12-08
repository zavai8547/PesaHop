import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (password.length < 12) {
      setMessage('Your password must contain at least 12 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Your passwords do not match.')
      return
    }

    if (!/^(?:\\+254|254|0)7\\d{8}$/.test(phone.replace(/[\\s-]/g, ''))) {
      setMessage('Enter a valid Kenyan mobile number, for example 0712345678.')
      return
    }

    if (!acceptedTerms) {
      setMessage('You must accept the Terms and Privacy Policy to continue.')
      return
    }

    setMessage('The registration service has not been connected yet. No account was created.')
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

        <p className="-mt-2 text-xs text-slate-400">Use at least 12 characters. We'll enforce the full password policy on the server too.</p>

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

        {message && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">{message}</p>}

        <button type="submit" className="primary-button w-full py-3.5">Create account</button>

        <p className="text-center text-xs leading-5 text-slate-400">By creating an account, you agree to provide accurate information about yourself and your business.</p>
      </form>
    </AuthLayout>
  )
}
