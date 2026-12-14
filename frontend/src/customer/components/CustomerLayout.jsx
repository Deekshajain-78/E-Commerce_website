import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useCart } from '../../hooks/useCart.js'
import { useWishlist } from '../../hooks/useWishlist.js'
import { useAuth } from '../../hooks/useAuth.js'
import { categories } from '../../utils/mockData.js'

export default function CustomerLayout() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { items } = useCart()
  const { ids } = useWishlist()
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const navClass = ({ isActive }) => `text-sm font-semibold ${isActive ? 'text-slate-950' : 'text-slate-600 hover:text-slate-950'}`
  const submitSearch = (event) => {
    event.preventDefault()
    const term = query.trim()
    if (term) navigate(`/search?q=${encodeURIComponent(term)}`)
  }
  return (
    <div className="min-h-screen bg-[#f7f7f5] text-slate-900">
      <div className="bg-slate-950 px-4 py-2 text-center text-xs font-medium text-white">
        Free delivery on orders over ₹5,000
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
          <button onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center lg:hidden" aria-label="Toggle navigation">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="shrink-0 text-2xl font-black tracking-[-0.04em] text-slate-950">Jain<span className="text-indigo-600">Cart</span></Link>
          <nav className="hidden items-center gap-7 lg:flex">
            <NavLink to="/" className={navClass}>New</NavLink>
            <NavLink to="/products" className={navClass}>Shop</NavLink>
            {categories.slice(0, 3).map((category) => (
              <Link key={category.id} to={`/category/${category.slug}`} className="text-sm font-semibold text-slate-600 hover:text-slate-950">{category.name}</Link>
            ))}
          </nav>
          <form onSubmit={submitSearch} className="ml-auto hidden w-full max-w-sm md:flex">
            <label className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-slate-400 focus:bg-white" placeholder="Search products" />
            </label>
          </form>
          <div className="flex items-center gap-1">
            <Link to="/search" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100 md:hidden" aria-label="Search"><Search size={20} /></Link>
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-slate-100 sm:grid" aria-label="Account"><User size={20} /></Link>
                <button
                  type="button"
                  onClick={() => { logout(); navigate('/') }}
                  className="hidden rounded-full px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 sm:block"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="hidden rounded-full px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:block">
                Sign in
              </Link>
            )}
            <Link to="/profile?tab=wishlist" className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-slate-100 sm:grid" aria-label="Wishlist">
              <Heart size={20} />{ids.length > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-indigo-600 px-1 text-[9px] font-bold text-white">{ids.length}</span>}
            </Link>
            <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100" aria-label="Cart">
              <ShoppingBag size={20} />{cartCount > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-slate-950 px-1 text-[9px] font-bold text-white">{cartCount}</span>}
            </Link>
          </div>
        </div>
        {open && (
          <nav className="border-t border-slate-100 bg-white px-4 py-5 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              <NavLink onClick={() => setOpen(false)} to="/" className="rounded-lg px-3 py-3 font-semibold">New arrivals</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/products" className="rounded-lg px-3 py-3 font-semibold">All products</NavLink>
              {categories.map((category) => <Link onClick={() => setOpen(false)} key={category.id} to={`/category/${category.slug}`} className="rounded-lg px-3 py-3 font-semibold text-slate-600">{category.name}</Link>)}
              {isAuthenticated ? (
                <button onClick={() => { logout(); navigate('/') ; setOpen(false) }} className="rounded-lg px-3 py-3 text-left font-semibold text-red-600">Sign out</button>
              ) : (
                <Link onClick={() => setOpen(false)} to="/login" className="rounded-lg px-3 py-3 font-semibold">Sign in</Link>
              )}
            </div>
          </nav>
        )}
      </header>
      <Outlet />
      <footer className="mt-20 bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:px-8">
          <div><Link to="/" className="text-2xl font-black tracking-tight">JainCart</Link><p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">Modern essentials designed for considered everyday living.</p></div>
          <div><p className="text-sm font-bold">Shop</p><div className="mt-4 space-y-3 text-sm text-slate-400"><Link className="block" to="/products">New arrivals</Link><Link className="block" to="/products">Best sellers</Link><Link className="block" to="/category/fashion">Fashion</Link></div></div>
          <div><p className="text-sm font-bold">Help</p><div className="mt-4 space-y-3 text-sm text-slate-400"><Link className="block" to="/orders">Track order</Link><Link className="block" to="/profile">Account</Link><Link className="block" to="/returns">Returns</Link></div></div>
          <div><p className="text-sm font-bold">Stay inspired</p><div className="mt-4 flex"><input className="min-w-0 flex-1 rounded-l-lg border border-slate-700 bg-slate-900 px-3 text-sm" placeholder="Email address" /><button className="rounded-r-lg bg-white px-3 text-sm font-bold text-slate-950">Join</button></div></div>
        </div>
        <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-slate-500">© 2026 JainCart. All rights reserved.</div>
      </footer>
    </div>
  )
}
