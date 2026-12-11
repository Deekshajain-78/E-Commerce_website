import { Link } from 'react-router-dom'
import Input from '../../components/Input.jsx'

export default function LoginPage() {
  return (
    <main className="grid min-h-[720px] lg:grid-cols-2">
      <div className="hidden lg:block"><img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=85" alt="" className="h-full w-full object-cover" /></div>
      <div className="grid place-items-center px-4 py-16"><form className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm sm:p-10" onSubmit={(event) => event.preventDefault()}><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Welcome back</p><h1 className="mt-2 text-3xl font-black">Sign in</h1><div className="mt-8 space-y-5"><Input label="Email address" type="email" placeholder="you@example.com" /><Input label="Password" type="password" placeholder="••••••••" /></div><div className="mt-4 flex justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" /> Remember me</label><button type="button" className="font-semibold">Forgot password?</button></div><button className="mt-6 h-12 w-full rounded-full bg-slate-950 text-sm font-bold text-white">Sign in</button><p className="mt-6 text-center text-sm text-slate-500">New to JainCart? <Link to="/register" className="font-bold text-slate-950">Create account</Link></p></form></div>
    </main>
  )
}
