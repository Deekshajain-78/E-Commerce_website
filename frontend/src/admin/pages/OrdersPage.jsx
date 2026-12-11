import { useMemo, useState } from 'react'
import { Eye, MoreHorizontal } from 'lucide-react'
import { adminOrders } from '../../utils/adminMockData.js'
import { formatPrice } from '../../utils/format.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function OrdersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const filtered = useMemo(() => adminOrders.filter((order) =>
    (status === 'All' || order.status === status)
    && `${order.id} ${order.customer} ${order.email}`.toLowerCase().includes(search.toLowerCase()),
  ), [search, status])
  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Operations</p><h1 className="mt-1 text-3xl font-black">Orders</h1></div>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} filter={status} onFilter={setStatus} filterOptions={['All','Processing','Shipped','Delivered','Cancelled']} /></div><div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Items</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody>{filtered.map((order) => <tr key={order.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-sm font-black">{order.id}</td><td className="px-5 py-4"><p className="text-sm font-bold">{order.customer}</p><p className="text-xs text-slate-400">{order.email}</p></td><td className="px-5 py-4 text-sm text-slate-500">{order.date}</td><td className="px-5 py-4 text-sm">{order.items}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(order.total)}</td><td className="px-5 py-4"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{order.payment}</span></td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : order.status === 'Cancelled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{order.status}</span></td><td className="px-5 py-4"><div className="flex justify-end"><button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><Eye size={16} /></button><button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><MoreHorizontal size={16} /></button></div></td></tr>)}</tbody></table></div>{filtered.length===0 && <div className="py-16 text-center text-sm text-slate-500">No matching orders.</div>}<div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm text-slate-500"><span>{filtered.length} orders</span><span>Page 1 of 1</span></div></div>
    </div>
  )
}
