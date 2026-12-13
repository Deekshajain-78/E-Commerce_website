import { useEffect, useState } from 'react'
import { adminService } from '../../services/adminService.js'
import { formatPrice } from '../../utils/format.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function CustomersPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalPages: 1 })
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminService.getCustomers({ search: search || undefined, page, size: 10 })
      .then((result) => {
        if (active) setData(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load customers')
      })
    return () => {
      active = false
    }
  }, [search, page])

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Audience</p><h1 className="mt-1 text-3xl font-black">Customers</h1></div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} /></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Orders</th><th className="px-5 py-3">Total spent</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{data.content.map((customer) => <tr key={customer.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><p className="text-sm font-bold">{customer.firstName} {customer.lastName}</p><p className="text-xs text-slate-400">{customer.email}</p></td><td className="px-5 py-4 text-sm">{customer.orderCount}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(customer.totalSpent)}</td><td className="px-5 py-4 text-sm text-slate-500">{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${customer.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{customer.active ? 'Active' : 'Inactive'}</span></td></tr>)}</tbody></table></div><div className="flex justify-between border-t border-slate-100 px-5 py-4 text-sm"><span>{data.content.length} customers</span><div className="flex gap-2"><button disabled={page===0} onClick={() => setPage(page-1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button disabled={page+1>=data.totalPages} onClick={() => setPage(page+1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div></div></div>
    </div>
  )
}
