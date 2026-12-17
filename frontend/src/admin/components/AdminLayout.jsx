import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell, Boxes, ChevronDown, LayoutDashboard, Menu, Package,
  ReceiptText, Search, Settings, ShoppingBag, Users, X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const { logout } = useAuth()
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-950'
    }`

  const links = [
    { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: Boxes },
    { to: '/admin/inventory', label: 'Inventory', icon: ShoppingBag },
    { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/reports', label: 'Sales reports', icon: Settings },
  ]
  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900">
      {open && <button className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-20 items-center justify-between px-6">
          <Link to="/admin" className="text-xl font-black tracking-tight">Naxo<span className="text-indigo-600">Kart</span> <span className="text-slate-400">Admin</span></Link>
          <button onClick={() => setOpen(false)} className="lg:hidden"><X size={20} /></button>
        </div>
        <nav className="flex-1 space-y-1 px-4">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
          {links.map(({ to, end, label, icon: Icon }) => (
            <NavLink key={to} end={end} to={to} className={linkClass} onClick={() => setOpen(false)}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="m-4 rounded-2xl bg-slate-950 p-4 text-white">
          <p className="text-xs text-slate-400">Monthly target</p>
          <div className="mt-2 flex items-end justify-between"><strong className="text-xl">₹48.2k</strong><span className="text-xs text-emerald-400">82%</span></div>
          <div className="mt-3 h-1.5 rounded-full bg-white/10"><div className="h-full w-[82%] rounded-full bg-indigo-400" /></div>
        </div>
        <Link to="/" className="mx-4 mb-5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100">
          <ShoppingBag size={18} /> View storefront
        </Link>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} className="mr-3 grid h-10 w-10 place-items-center rounded-xl border border-slate-200 lg:hidden" aria-label="Open sidebar"><Menu size={20} /></button>
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-slate-400" placeholder="Search administration..." />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200" aria-label="Notifications"><Bell size={19} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" /></button>
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-100 text-sm font-black text-indigo-700">AM</div>
                <div className="hidden text-left sm:block"><p className="text-sm font-bold">Alex Morgan</p><p className="text-xs text-slate-400">Administrator</p></div>
                <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
              </button>
              {profileOpen && <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"><button onClick={() => navigate('/admin/profile')} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50">Admin profile</button><button onClick={() => { logout(); navigate('/') }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Sign out</button></div>}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
