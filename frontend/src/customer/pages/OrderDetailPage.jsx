import { ArrowLeft, PackageCheck, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let active = true
    orderService.getById(id)
      .then((result) => {
        if (active) setOrder(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load order')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const cancelOrder = async () => {
    setCancelling(true)
    setError('')
    try {
      setOrder(await orderService.cancel(id))
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <main className="mx-auto max-w-5xl px-4 py-12"><div className="h-64 animate-pulse rounded-3xl bg-slate-200" /></main>
  if (error) return <main className="mx-auto max-w-5xl px-4 py-12"><div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div></main>
  if (!order) return null

  const cancellable = ['PENDING', 'PAID', 'PROCESSING'].includes(order.status)

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft size={16} /> Back to orders</Link>
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Order details</p><h1 className="mt-2 text-3xl font-black">{order.orderNumber}</h1></div><span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{order.status}</span></div>
      {cancellable && <button onClick={cancelOrder} disabled={cancelling} className="mt-5 rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-600 disabled:opacity-50">{cancelling ? 'Cancelling...' : 'Cancel order'}</button>}
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Items</h2><div className="mt-4 divide-y divide-slate-100">{order.items.map((item) => <div key={item.id} className="flex items-center gap-4 py-4"><div className="grid h-12 w-12 place-items-center rounded-xl bg-slate-100"><PackageCheck size={20} /></div><div className="min-w-0 flex-1"><p className="font-bold">{item.productName}</p><p className="text-xs text-slate-400">{item.sku} · Qty {item.quantity}</p></div><p className="font-bold">{formatPrice(item.lineTotal)}</p></div>)}</div></section>
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Summary</h2><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div><div className="flex justify-between"><span className="text-slate-500">Delivery</span><span>{order.shippingFee > 0 ? formatPrice(order.shippingFee) : 'Free'}</span></div><div className="flex justify-between"><span className="text-slate-500">Tax</span><span>{formatPrice(order.taxAmount)}</span></div><div className="flex justify-between border-t border-slate-100 pt-4 text-base font-black"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div></div><div className="mt-6 border-t border-slate-100 pt-5"><p className="text-xs font-bold uppercase text-slate-400">Payment</p><p className="mt-2 text-sm font-bold">{order.paymentStatus || 'Pending'}</p><p className="mt-1 break-all text-xs text-slate-400">{order.paymentReference}</p></div><div className="mt-6 border-t border-slate-100 pt-5"><p className="text-xs font-bold uppercase text-slate-400">Delivery address</p><p className="mt-2 text-sm font-bold">{order.shippingAddress?.recipientName}</p><p className="mt-1 text-sm text-slate-500">{order.shippingAddress?.addressLine1}<br />{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p></div></aside>
      </div>
    </main>
  )
}
