import { useEffect, useState } from 'react'
import { ArrowUpRight, Package, ReceiptText, ShoppingCart, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminService } from '../../services/adminService.js'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([adminService.getSummary(), orderService.getAdminAll()])
      .then(([summaryData, orderData]) => {
        if (active) {
          setSummary(summaryData)
          setOrders(orderData)
        }
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load dashboard')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) return <div className="grid min-h-[400px] place-items-center text-sm text-slate-500">Loading dashboard...</div>
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>

  const cards = [
    { label: 'Total revenue', value: formatPrice(summary?.totalSales || 0), icon: ReceiptText, tone: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total orders', value: String(summary?.totalOrders || 0), icon: ShoppingCart, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Customers', value: String(summary?.totalCustomers || 0), icon: Users, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Avg. order', value: formatPrice(summary?.averageOrderValue || 0), icon: Package, tone: 'bg-rose-50 text-rose-700' },
  ]
  const sales = summary?.salesSeries || []
  const categorySales = summary?.categorySales || []

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Overview</p><h1 className="mt-1 text-3xl font-black">Dashboard</h1></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon, tone }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div><div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={19} /></div></div><div className="mt-5 flex items-center gap-1 text-xs font-bold text-emerald-600"><ArrowUpRight size={14} /> Live database <span className="ml-1 font-normal text-slate-400">total</span></div></article>)}</div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Sales overview</h2><p className="mt-1 text-xs text-slate-400">Revenue over the last 12 months</p><div className="mt-8 flex h-64 items-end gap-2">{sales.map((point) => { const max = Math.max(...sales.map((item) => Number(item.revenue) || 0), 1); const height = Math.max(4, (Number(point.revenue) / max) * 100); return <div key={point.period} className="group flex min-w-0 flex-1 flex-col items-center"><div className="w-full rounded-t-lg bg-indigo-400 transition group-hover:bg-indigo-600" style={{ height: `${height}%` }} title={`${point.period}: ${formatPrice(point.revenue)}`} /><span className="mt-2 text-[9px] text-slate-400">{point.period.slice(5)}</span></div> })}</div></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Sales by category</h2><p className="mt-1 text-xs text-slate-400">Share of paid order revenue</p><div className="mt-7 space-y-5">{categorySales.length ? categorySales.map((item, index) => <div key={item.category}><div className="mb-2 flex justify-between text-sm"><span className="font-semibold">{item.category}</span><span className="text-slate-500">{item.percentage.toFixed(1)}%</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full" style={{ width: `${item.percentage}%`, backgroundColor: ['#4f46e5','#0ea5e9','#10b981','#f59e0b'][index % 4] }} /></div></div>) : <p className="text-sm text-slate-500">No sales data yet.</p>}</div></section>
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-5"><div><h2 className="font-black">Recent orders</h2></div><Link to="/admin/orders" className="text-sm font-bold text-indigo-600">View all</Link></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{orders.slice(0,5).map((order) => <tr key={order.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-sm font-bold">{order.orderNumber}</td><td className="px-5 py-4 text-sm">{order.shippingAddress?.recipientName || 'Customer'}</td><td className="px-5 py-4 text-sm text-slate-500">{new Date(order.placedAt).toLocaleDateString()}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(order.totalAmount)}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">{order.status}</span></td></tr>)}</tbody></table></div></section>
    </div>
  )
}
