import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('The password recovery service has not been connected yet. No email was sent.')
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter the email address associated with your account. We'll use it to help you recover access once email recovery is connected."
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

        {message && <p role="status" className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">{message}</p>}

        <button type="submit" className="primary-button w-full py-3.5">Continue</button>
      </form>
    </AuthLayout>
  )
}
