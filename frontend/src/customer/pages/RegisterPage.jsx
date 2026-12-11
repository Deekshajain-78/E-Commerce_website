import { Link } from 'react-router-dom'
import Input from '../../components/Input.jsx'

export default function RegisterPage() {
  return (
    <main className="grid min-h-[720px] place-items-center px-4 py-16">
      <form className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-sm sm:p-10" onSubmit={(event) => event.preventDefault()}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Create account</p><h1 className="mt-2 text-3xl font-black">Join JainCart</h1>
        <div className="mt-8 grid gap-5 sm:grid-cols-2"><Input label="First name" placeholder="Alex" /><Input label="Last name" placeholder="Morgan" /><div className="sm:col-span-2"><Input label="Email address" type="email" placeholder="you@example.com" /></div><div className="sm:col-span-2"><Input label="Password" type="password" placeholder="Create a password" /></div></div>
        <label className="mt-5 flex gap-2 text-sm text-slate-600"><input type="checkbox" /> I agree to the terms and privacy policy.</label>
        <button className="mt-6 h-12 w-full rounded-full bg-slate-950 text-sm font-bold text-white">Create account</button>
        <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-slate-950">Sign in</Link></p>
      </form>
    </main>
  )
}
