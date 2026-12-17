import { Heart, Package, PackageCheck, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Input from '../../components/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useWishlist } from '../../hooks/useWishlist.js'
import { authService } from '../../services/authService.js'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'

const TABS = [
  { id: 'profile',  label: 'Profile',  icon: User },
  { id: 'orders',   label: 'Orders',   icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
]

// ── Profile tab ──────────────────────────────────────────────
function ProfileTab() {
  const { user, login } = useAuth()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    phone:     user?.phone     || '',
  })
  const [saving, setSaving]   = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess('')
    try {
      const updated = await authService.updateProfile({
        firstName: form.firstName.trim(),
        lastName:  form.lastName.trim(),
        phone:     form.phone?.trim() || null,
      })
      localStorage.setItem('naxokart_auth', JSON.stringify(updated))
      setSuccess('Profile updated successfully.')
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.response?.data?.errors?.[0]
        || 'Failed to update profile.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-black">Personal details</h2>
      {success && <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{success}</div>}
      {error   && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Input label="First name" required value={form.firstName} onChange={set('firstName')} />
        <Input label="Last name"  required value={form.lastName}  onChange={set('lastName')} />
        <div className="sm:col-span-2">
          <Input label="Email address" type="email" value={user?.email || ''} disabled />
        </div>
        <Input label="Phone" value={form.phone} onChange={set('phone')} />
      </div>
      <button disabled={saving} type="submit" className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  )
}

// ── Orders tab ───────────────────────────────────────────────
function OrdersTab() {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    orderService.getAll()
      .then(setOrders)
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load orders.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
  if (error)   return <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
  if (!orders.length) return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <Package className="mx-auto text-slate-300" size={44} />
      <p className="mt-4 font-bold">No orders yet</p>
      <p className="mt-1 text-sm text-slate-500">Your purchases will appear here.</p>
      <Link to="/products" className="mt-5 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Start shopping</Link>
    </div>
  )

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Link key={order.id} to={`/orders/${order.id}`}
          className="flex rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
              <PackageCheck size={22} />
            </div>
            <div>
              <p className="font-black">Order {order.orderNumber}</p>
              <p className="mt-1 text-sm text-slate-500">
                {new Date(order.placedAt).toLocaleDateString()} · {order.items?.length ?? 0} item(s)
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-6 pl-4">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{order.status}</span>
            <div className="text-right">
              <p className="text-xs text-slate-400">Total</p>
              <p className="font-black">{formatPrice(order.totalAmount)}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

// ── Wishlist tab ─────────────────────────────────────────────
function WishlistTab() {
  const { ids, toggle } = useWishlist()

  if (!ids.length) return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <Heart className="mx-auto text-slate-300" size={44} />
      <p className="mt-4 font-bold">Your wishlist is empty</p>
      <p className="mt-1 text-sm text-slate-500">Save items you love and find them here.</p>
      <Link to="/products" className="mt-5 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Browse products</Link>
    </div>
  )

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-black">Saved items <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-1 text-sm">{ids.length}</span></h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {ids.map((id) => (
          <div key={id} className="flex items-center justify-between rounded-2xl border border-slate-100 p-4">
            <div>
              <p className="text-sm font-bold text-slate-700">Product #{id}</p>
              <Link to={`/products/${id}`} className="mt-1 text-xs font-bold text-indigo-600 hover:underline">View product</Link>
            </div>
            <button onClick={() => toggle(id)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-red-500 hover:bg-red-50">Remove</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Settings tab ─────────────────────────────────────────────
function SettingsTab() {
  const [form, setForm]       = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving]   = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    setSaving(true); setError(''); setSuccess('')
    try {
      await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      setSuccess('Password changed successfully.')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setError(err?.response?.data?.message || 'Current password is incorrect.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-black">Change password</h2>
        <p className="mt-1 text-sm text-slate-500">Must be at least 8 characters with uppercase, lowercase, and a digit.</p>
        {success && <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{success}</div>}
        {error   && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="mt-6 grid gap-5">
          <Input label="Current password"  type="password" required value={form.currentPassword}  onChange={set('currentPassword')} />
          <Input label="New password"       type="password" required value={form.newPassword}       onChange={set('newPassword')} />
          <Input label="Confirm new password" type="password" required value={form.confirmPassword} onChange={set('confirmPassword')} />
        </div>
        <button disabled={saving} type="submit" className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
          {saving ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </div>
  )
}

// ── Main ProfilePage ──────────────────────────────────────────
export default function ProfilePage() {
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') || 'profile'
  const [tab, setTab] = useState(initialTab)
  const { user } = useAuth()

  const panels = { profile: <ProfileTab />, orders: <OrdersTab />, wishlist: <WishlistTab /> }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Account</p>
      <h1 className="mt-2 text-4xl font-black">
        {user?.firstName ? `Hi, ${user.firstName}` : 'My account'}
      </h1>
      <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr]">

        {/* Sidebar */}
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition first:mt-0 ${
                tab === id
                  ? 'bg-slate-950 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </aside>

        {/* Panel */}
        <div>{panels[tab]}</div>
      </div>
    </main>
  )
}
