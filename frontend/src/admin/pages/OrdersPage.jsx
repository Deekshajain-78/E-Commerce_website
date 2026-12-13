import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'
import { exportCsv } from '../../utils/exportCsv.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = () => {
    setLoading(true)
    orderService.getAdminAll()
      .then(setOrders)
      .catch((reason) => setError(reason?.response?.data?.message || 'Unable to load orders'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    orderService.getAdminAll()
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

  const filtered = orders.filter((order) =>
    (status === 'All' || order.status === status)
    && `${order.orderNumber} ${order.shippingAddress?.recipientName || ''}`.toLowerCase().includes(search.toLowerCase()),
  )

  const handleExport = () => {
    const exportRows = filtered.map((order) => ({
      orderNumber: order.orderNumber,
      customer: order.shippingAddress?.recipientName || 'Customer',
      date: new Date(order.placedAt).toLocaleDateString(),
      items: order.items.length,
      total: order.totalAmount,
      payment: order.paymentStatus || '',
      status: order.status,
    }))
    exportCsv(
      exportRows,
      ['orderNumber', 'customer', 'date', 'items', 'total', 'payment', 'status'],
      { orderNumber: 'Order Number', customer: 'Customer', date: 'Date', items: 'Items', total: 'Total (₹)', payment: 'Payment', status: 'Status' },
      `orders_${new Date().toISOString().slice(0,10)}.csv`
    )
  }

  const updateStatus = async (orderId, nextStatus) => {
    try {
      await orderService.updateStatus(orderId, nextStatus)
      loadOrders()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to update order status')
    }
  }

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Operations</p><h1 className="mt-1 text-3xl font-black">Orders</h1></div>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} filter={status} onFilter={setStatus} filterOptions={['All','PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED']} onExport={handleExport} /></div>
        {loading ? <div className="p-10 text-center text-sm text-slate-500">Loading orders...</div>
          : error ? <div className="p-5 text-sm text-red-700">{error}</div>
          : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Items</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody>{filtered.map((order) => <tr key={order.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-sm font-black">{order.orderNumber}</td><td className="px-5 py-4 text-sm">{order.shippingAddress?.recipientName || 'Customer'}</td><td className="px-5 py-4 text-sm text-slate-500">{new Date(order.placedAt).toLocaleDateString()}</td><td className="px-5 py-4 text-sm">{order.items.length}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(order.totalAmount)}</td><td className="px-5 py-4"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{order.paymentStatus}</span></td><td className="px-5 py-4"><select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold"><option>PENDING</option><option>PAID</option><option>PROCESSING</option><option>SHIPPED</option><option>DELIVERED</option><option>CANCELLED</option><option>REFUNDED</option></select></td><td className="px-5 py-4"><button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><Eye size={16} /></button></td></tr>)}</tbody></table></div>}
        {!loading && !error && filtered.length === 0 && <div className="py-16 text-center text-sm text-slate-500">No matching orders.</div>}
      </div>
    </div>
  )
}
