import { PackageCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    orderService.getAll()
      .then((result) => {
        if (active) setOrders(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load orders')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Account</p>
      <h1 className="mt-2 text-4xl font-black">My orders</h1>
      {loading ? <div className="mt-8 space-y-4">{[1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-3xl bg-slate-200" />)}</div>
        : error ? <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
        : orders.length ? <div className="mt-8 space-y-4">{orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="flex rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700"><PackageCheck size={22} /></div><div><p className="font-black">Order {order.orderNumber}</p><p className="mt-1 text-sm text-slate-500">{new Date(order.placedAt).toLocaleDateString()} · {order.items.length} item(s)</p></div></div>
            <div className="ml-auto flex items-center gap-6 pl-4"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{order.status}</span><div className="text-right"><p className="text-xs text-slate-400">Total</p><p className="font-black">{formatPrice(order.totalAmount)}</p></div></div>
          </Link>
        ))}</div>
        : <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center"><p className="font-bold">No orders yet</p><p className="mt-2 text-sm text-slate-500">Your purchases will appear here.</p></div>}
      <Link to="/products" className="mt-8 inline-flex text-sm font-bold underline">Continue shopping</Link>
    </main>
  )
}
