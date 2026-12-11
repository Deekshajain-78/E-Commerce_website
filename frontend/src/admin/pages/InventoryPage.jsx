import { useMemo, useState } from 'react'
import { AlertTriangle, PackageCheck } from 'lucide-react'
import { adminProducts } from '../../utils/adminMockData.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function InventoryPage() {
  const [rows] = useState(adminProducts)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const filtered = useMemo(() => rows.filter((row) => (filter === 'All' || (filter === 'Low stock' ? row.stock > 0 && row.stock <= 9 : row.stock === 0)) && row.name.toLowerCase().includes(search.toLowerCase())), [rows, search, filter])
  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Warehouse</p><h1 className="mt-1 text-3xl font-black">Inventory</h1></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex justify-between"><p className="text-sm text-slate-500">Total units</p><PackageCheck size={19} className="text-indigo-600" /></div><p className="mt-3 text-2xl font-black">89</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Low stock</p><p className="mt-3 text-2xl font-black text-amber-600">2 SKUs</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex justify-between"><p className="text-sm text-slate-500">Out of stock</p><AlertTriangle size={19} className="text-red-600" /></div><p className="mt-3 text-2xl font-black text-red-600">1 SKU</p></div></div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} filterOptions={['All','Low stock','Out of stock']} /></div><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Product</th><th className="px-5 py-3">SKU</th><th className="px-5 py-3">Available</th><th className="px-5 py-3">Reserved</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-sm font-bold">{row.name}</td><td className="px-5 py-4 text-sm text-slate-500">{row.sku}</td><td className="px-5 py-4 text-sm font-bold">{row.stock}</td><td className="px-5 py-4 text-sm text-slate-500">{row.stock > 0 ? Math.min(4, row.stock) : 0}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.stock === 0 ? 'bg-red-50 text-red-700' : row.stock <= 9 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{row.stock === 0 ? 'Out of stock' : row.stock <= 9 ? 'Low stock' : 'In stock'}</span></td></tr>)}</tbody></table></div></div>
    </div>
  )
}
