import { useMemo, useState } from 'react'
import { Edit3, MoreHorizontal, Trash2 } from 'lucide-react'
import { adminProducts } from '../../utils/adminMockData.js'
import { formatPrice } from '../../utils/format.js'
import AdminModal from '../components/AdminModal.jsx'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function AdminProductsPage() {
  const [rows, setRows] = useState(adminProducts)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [modal, setModal] = useState(null)
  const [draft, setDraft] = useState({ name: '', sku: '', category: 'Electronics', price: '', stock: '' })

  const filtered = useMemo(() => rows.filter((row) =>
    (status === 'All' || row.status === status)
    && `${row.name} ${row.sku} ${row.category}`.toLowerCase().includes(search.toLowerCase()),
  ), [rows, search, status])

  const openCreate = () => {
    setDraft({ name: '', sku: '', category: 'Electronics', price: '', stock: '' })
    setModal({ type: 'create' })
  }
  const openEdit = (row) => {
    setDraft({ ...row })
    setModal({ type: 'edit', id: row.id })
  }
  const submit = (event) => {
    event.preventDefault()
    if (modal.type === 'create') {
      setRows((current) => [...current, { ...draft, id: Date.now(), price: Number(draft.price), stock: Number(draft.stock), status: 'Active', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=300&q=80' }])
    } else {
      setRows((current) => current.map((row) => row.id === modal.id ? { ...row, ...draft, price: Number(draft.price), stock: Number(draft.stock) } : row))
    }
    setModal(null)
  }
  const remove = (id) => setRows((current) => current.filter((row) => row.id !== id))

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Catalog</p><h1 className="mt-1 text-3xl font-black">Products</h1></div>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-4 sm:p-5"><AdminTableToolbar search={search} onSearch={setSearch} onAdd={openCreate} addLabel="Add product" filter={status} onFilter={setStatus} filterOptions={['All', 'Active', 'Low stock', 'Out of stock']} /></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3"><input type="checkbox" /></th><th className="px-3 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><input type="checkbox" /></td><td className="px-3 py-4"><div className="flex items-center gap-3"><img src={row.image} alt="" className="h-11 w-11 rounded-xl object-cover" /><div><p className="text-sm font-bold">{row.name}</p><p className="mt-1 text-xs text-slate-400">{row.sku}</p></div></div></td><td className="px-3 py-4 text-sm text-slate-600">{row.category}</td><td className="px-3 py-4 text-sm font-bold">{formatPrice(row.price)}</td><td className="px-3 py-4 text-sm">{row.stock}</td><td className="px-3 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : row.status === 'Low stock' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>{row.status}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Edit"><Edit3 size={16} /></button><button onClick={() => remove(row.id)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={16} /></button><button className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="More"><MoreHorizontal size={16} /></button></div></td></tr>)}</tbody></table></div>
        {filtered.length === 0 && <div className="py-16 text-center"><p className="font-bold">No products found</p><p className="mt-1 text-sm text-slate-400">Try changing the search or status filter.</p></div>}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm text-slate-500"><span>{filtered.length} products</span><div className="flex gap-2"><button className="rounded-lg border border-slate-200 px-3 py-1.5" disabled>Previous</button><button className="rounded-lg bg-slate-950 px-3 py-1.5 text-white">1</button><button className="rounded-lg border border-slate-200 px-3 py-1.5">Next</button></div></div>
      </div>
      <AdminModal open={Boolean(modal)} title={modal?.type === 'edit' ? 'Edit product' : 'Add product'} onClose={() => setModal(null)} onSubmit={submit} submitLabel={modal?.type === 'edit' ? 'Update product' : 'Create product'}>
        <div className="grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2 text-sm font-bold">Product name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none" required /></label><label className="text-sm font-bold">SKU<input value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none" required /></label><label className="text-sm font-bold">Category<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal"><option>Electronics</option><option>Fashion</option><option>Footwear</option><option>Home</option><option>Accessories</option></select></label><label className="text-sm font-bold">Price<input type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" required /></label><label className="text-sm font-bold">Stock<input type="number" min="0" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" required /></label></div>
      </AdminModal>
    </div>
  )
}
