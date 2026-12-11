import { PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/format.js'

const orders = [
  { id: 'NC-10482', date: '10 Jun 2026', status: 'Delivered', total: 218, items: 3 },
  { id: 'NC-10391', date: '24 May 2026', status: 'Processing', total: 129, items: 1 },
]

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Account</p><h1 className="mt-2 text-4xl font-black">My orders</h1>
      <div className="mt-8 space-y-4">
        {orders.map((order) => <article key={order.id} className="rounded-3xl border border-slate-200 bg-white p-5 sm:flex sm:items-center sm:justify-between sm:p-6"><div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700"><PackageCheck size={22} /></div><div><p className="font-black">Order {order.id}</p><p className="mt-1 text-sm text-slate-500">{order.date} · {order.items} item{order.items > 1 ? 's' : ''}</p></div></div><div className="mt-5 flex items-center justify-between sm:mt-0 sm:gap-8"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{order.status}</span><div className="text-right"><p className="text-xs text-slate-400">Total</p><p className="font-black">{formatPrice(order.total)}</p></div></div></article>)}
      </div>
      <Link to="/products" className="mt-8 inline-flex text-sm font-bold underline">Continue shopping</Link>
    </main>
  )
}
