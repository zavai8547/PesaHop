import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('The authentication service has not been connected yet. No login was attempted.')
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to your PesaHop account to manage your payment collections."
      footer={<>New to PesaHop? <Link to="/register" className="font-bold text-[#A17B36] hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="youemail@example.com"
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

        {message && <p role="status" className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">{message}</p>}

        <button type="submit" className="primary-button w-full py-3.5">Log in</button>
      </form>
    </AuthLayout>
  )
}
