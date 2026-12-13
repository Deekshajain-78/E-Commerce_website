import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../../components/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-[720px] place-items-center px-4 py-16">
      <form className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-sm sm:p-10" onSubmit={submit}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Create account</p>
        <h1 className="mt-2 text-3xl font-black">Join JainCart</h1>
        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Input label="First name" required value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} placeholder="Alex" />
          <Input label="Last name" required value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} placeholder="Morgan" />
          <div className="sm:col-span-2"><Input label="Email address" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></div>
          <div className="sm:col-span-2"><Input label="Password" type="password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Uppercase, lowercase and a number" /></div>
          <div className="sm:col-span-2"><Input label="Phone (optional)" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+1 555 0100" /></div>
        </div>
        <button disabled={submitting} className="mt-6 h-12 w-full rounded-full bg-slate-950 text-sm font-bold text-white disabled:opacity-50">{submitting ? 'Creating account...' : 'Create account'}</button>
        <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-slate-950">Sign in</Link></p>
      </form>
    </main>
  )
}
