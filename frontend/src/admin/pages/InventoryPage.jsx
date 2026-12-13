import { useEffect, useState } from 'react'
import { adminService } from '../../services/adminService.js'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function InventoryPage() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [draft, setDraft] = useState({})
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setRows(await adminService.getInventory())
      setError('')
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to load inventory')
    }
  }
  useEffect(() => {
    let active = true
    adminService.getInventory()
      .then((result) => {
        if (active) setRows(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load inventory')
      })
    return () => {
      active = false
    }
  }, [])

  const save = async (row) => {
    try {
      await adminService.updateInventory(row.productId, {
        quantity: Number(draft[row.productId]?.quantity ?? row.quantity),
        reservedQuantity: Number(draft[row.productId]?.reservedQuantity ?? row.reservedQuantity),
      })
      load()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to update inventory')
    }
  }

  const filtered = rows.filter((row) => {
    const matches = `${row.productName} ${row.sku}`.toLowerCase().includes(search.toLowerCase())
    if (!matches) return false
    if (filter === 'Low stock') return row.availableQuantity > 0 && row.availableQuantity <= 9
    if (filter === 'Out of stock') return row.availableQuantity === 0
    return true
  })

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Warehouse</p><h1 className="mt-1 text-3xl font-black">Inventory</h1></div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} filterOptions={['All','Low stock','Out of stock']} /></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Product</th><th className="px-5 py-3">SKU</th><th className="px-5 py-3">Quantity</th><th className="px-5 py-3">Reserved</th><th className="px-5 py-3">Available</th><th className="px-5 py-3"></th></tr></thead><tbody>{filtered.map((row) => <tr key={row.inventoryId} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-sm font-bold">{row.productName}</td><td className="px-5 py-4 text-sm text-slate-500">{row.sku}</td><td className="px-5 py-4"><input type="number" min="0" defaultValue={row.quantity} onChange={(event) => setDraft({ ...draft, [row.productId]: { quantity: event.target.value, reservedQuantity: draft[row.productId]?.reservedQuantity ?? row.reservedQuantity } })} className="h-9 w-24 rounded-lg border px-2 text-sm" /></td><td className="px-5 py-4"><input type="number" min="0" defaultValue={row.reservedQuantity} onChange={(event) => setDraft({ ...draft, [row.productId]: { quantity: draft[row.productId]?.quantity ?? row.quantity, reservedQuantity: event.target.value } })} className="h-9 w-24 rounded-lg border px-2 text-sm" /></td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.availableQuantity === 0 ? 'bg-red-50 text-red-700' : row.availableQuantity <= 9 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{row.availableQuantity}</span></td><td className="px-5 py-4"><button onClick={() => save(row)} className="rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-white">Save</button></td></tr>)}</tbody></table></div></div>
    </div>
  )
}
