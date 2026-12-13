import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Input from '../../components/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const adminLogin = location.pathname === '/admin/login'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = await login(form)
      const requested = location.state?.from
      if (result.roles?.includes('admin')) navigate(requested?.startsWith('/admin') ? requested : '/admin', { replace: true })
      else navigate(requested && !requested.startsWith('/admin') ? requested : '/', { replace: true })
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Invalid email or password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-[720px] lg:grid-cols-2">
      <div className="hidden lg:block"><img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=85" alt="" className="h-full w-full object-cover" /></div>
      <div className="grid place-items-center px-4 py-16">
        <form className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm sm:p-10" onSubmit={submit}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Welcome back</p>
          <h1 className="mt-2 text-3xl font-black">{adminLogin ? 'Admin sign in' : 'Sign in'}</h1>
          {adminLogin && <p className="mt-2 text-sm text-slate-500">Use an account with the admin role.</p>}
          {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="mt-8 space-y-5">
            <Input label="Email address" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
            <Input label="Password" type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="••••••••" />
          </div>
          <button disabled={submitting} className="mt-6 h-12 w-full rounded-full bg-slate-950 text-sm font-bold text-white disabled:opacity-50">{submitting ? 'Signing in...' : 'Sign in'}</button>
          <p className="mt-6 text-center text-sm text-slate-500">New to JainCart? <Link to="/register" className="font-bold text-slate-950">Create account</Link></p>
        </form>
      </div>
    </main>
  )
}
