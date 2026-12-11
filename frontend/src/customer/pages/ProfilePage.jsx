import { Heart, Package, Settings, User } from 'lucide-react'
import Input from '../../components/Input.jsx'

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Account</p><h1 className="mt-2 text-4xl font-black">Profile</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-3"><button className="flex w-full items-center gap-3 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white"><User size={18} /> Profile</button><button className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-600"><Package size={18} /> Orders</button><button className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-600"><Heart size={18} /> Wishlist</button><button className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-600"><Settings size={18} /> Settings</button></aside>
        <form className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7" onSubmit={(event) => event.preventDefault()}><h2 className="text-xl font-black">Personal details</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><Input label="First name" defaultValue="Alex" /><Input label="Last name" defaultValue="Morgan" /><div className="sm:col-span-2"><Input label="Email address" type="email" defaultValue="alex@example.com" /></div><Input label="Phone" defaultValue="+1 555 0100" /><Input label="Date of birth" type="date" /></div><button type="button" className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Save changes</button></form>
      </div>
    </main>
  )
}
