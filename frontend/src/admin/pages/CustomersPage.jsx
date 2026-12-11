import { useMemo, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { adminCustomers } from '../../utils/adminMockData.js'
import { formatPrice } from '../../utils/format.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function CustomersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const filtered = useMemo(() => adminCustomers.filter((customer) =>
    (status === 'All' || customer.status === status)
    && `${customer.name} ${customer.email}`.toLowerCase().includes(search.toLowerCase()),
  ), [search, status])
  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Audience</p><h1 className="mt-1 text-3xl font-black">Customers</h1></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Total customers</p><p className="mt-2 text-2xl font-black">1,284</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">New this month</p><p className="mt-2 text-2xl font-black">146</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Repeat rate</p><p className="mt-2 text-2xl font-black">38.4%</p></div></div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} filter={status} onFilter={setStatus} filterOptions={['All','Active','VIP','New']} /></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Orders</th><th className="px-5 py-3">Total spent</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody>{filtered.map((customer) => <tr key={customer.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-sm font-black text-indigo-700">{customer.name.split(' ').map((part) => part[0]).join('')}</div><div><p className="text-sm font-bold">{customer.name}</p><p className="text-xs text-slate-400">{customer.email}</p></div></div></td><td className="px-5 py-4 text-sm">{customer.orders}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(customer.spent)}</td><td className="px-5 py-4 text-sm text-slate-500">{customer.joined}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">{customer.status}</span></td><td className="px-5 py-4"><button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><MoreHorizontal size={16} /></button></td></tr>)}</tbody></table></div></div>
    </div>
  )
}
