import { useEffect, useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import { productService } from '../../services/productService.js'
import { categoryService } from '../../services/categoryService.js'
import { adminService } from '../../services/adminService.js'
import { formatPrice } from '../../utils/format.js'
import { exportCsv } from '../../utils/exportCsv.js'
import AdminModal from '../components/AdminModal.jsx'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function AdminProductsPage() {
  const [rows, setRows] = useState([])
  const [categories, setCategories] = useState([])
  const [inventory, setInventory] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [modal, setModal] = useState(null)
  const [draft, setDraft] = useState({ name: '', sku: '', slug: '', categoryId: '', price: '', stock: '', active: true, imageUrl: '' })
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [productData, categoryData, inventoryData] = await Promise.all([
        productService.getAll({ page, size: 10, search: search || undefined, sortBy: 'name', sortDirection: 'ASC' }),
        categoryService.getAll(),
        adminService.getInventory(),
      ])
      setRows(productData.content || [])
      setTotalPages(productData.totalPages || 1)
      setCategories(categoryData)
      setInventory(inventoryData)
      setError('')
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to load products')
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([
      productService.getAll({ page, size: 10, search: search || undefined, sortBy: 'name', sortDirection: 'ASC' }),
      categoryService.getAll(),
      adminService.getInventory(),
    ])
      .then(([productData, categoryData, inventoryData]) => {
        if (active) {
          setRows(productData.content || [])
          setTotalPages(productData.totalPages || 1)
          setCategories(categoryData)
          setInventory(inventoryData)
          setError('')
        }
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load products')
      })
    return () => {
      active = false
    }
  }, [page, search])

  const openCreate = () => {
    setDraft({ name: '', sku: '', slug: '', categoryId: categories[0]?.id || '', price: '', stock: '', active: true, imageUrl: '' })
    setModal({ type: 'create' })
  }

  const openEdit = (row) => {
    const stock = inventory.find((item) => item.productId === row.id)?.availableQuantity || 0
    setDraft({ name: row.name, sku: row.sku, slug: row.slug, categoryId: row.categoryId || '', price: row.price, stock, active: row.active, imageUrl: row.imageUrl || '' })
    setModal({ type: 'edit', id: row.id })
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const payload = {
      categoryId: draft.categoryId ? Number(draft.categoryId) : null,
      sku: draft.sku,
      name: draft.name,
      slug: draft.slug,
      description: '',
      price: Number(draft.price),
      active: draft.active,
      imageUrl: draft.imageUrl?.trim() || null,
    }
    try {
      let saved
      if (modal.type === 'create') saved = await apiCreate(payload)
      else saved = await apiUpdate(modal.id, payload)
      await adminService.updateInventory(saved.id, { quantity: Number(draft.stock || 0), reservedQuantity: 0 })
      setModal(null)
      load()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to save product')
    }
  }

  const apiCreate = (payload) => productService.create(payload)
  const apiUpdate = (id, payload) => productService.update(id, payload)
  const remove = async (id) => {
    try {
      await productService.remove(id)
      load()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to delete product')
    }
  }

  const filtered = rows.filter((row) => {
    if (status === 'All') return true
    if (status === 'Active') return row.active
    if (status === 'Out of stock') return (inventory.find((item) => item.productId === row.id)?.availableQuantity || 0) === 0
    return (inventory.find((item) => item.productId === row.id)?.availableQuantity || 0) > 0
  })

  const handleExport = () => {
    const exportRows = filtered.map((row) => ({
      name: row.name,
      sku: row.sku,
      category: row.categoryName || 'Uncategorized',
      price: row.price,
      stock: inventory.find((item) => item.productId === row.id)?.availableQuantity || 0,
      status: row.active ? 'Active' : 'Inactive',
    }))
    exportCsv(
      exportRows,
      ['name', 'sku', 'category', 'price', 'stock', 'status'],
      { name: 'Product Name', sku: 'SKU', category: 'Category', price: 'Price (₹)', stock: 'Stock', status: 'Status' },
      `products_${new Date().toISOString().slice(0,10)}.csv`
    )
  }

  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Catalog</p><h1 className="mt-1 text-3xl font-black">Products</h1></div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} onAdd={openCreate} addLabel="Add product" filter={status} onFilter={setStatus} filterOptions={['All','Active','In stock','Out of stock']} onExport={handleExport} /></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((row) => { const stock = inventory.find((item) => item.productId === row.id)?.availableQuantity || 0; return <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><p className="text-sm font-bold">{row.name}</p><p className="text-xs text-slate-400">{row.sku}</p></td><td className="px-5 py-4 text-sm">{row.categoryName || 'Uncategorized'}</td><td className="px-5 py-4 text-sm font-bold">{formatPrice(row.price)}</td><td className="px-5 py-4 text-sm">{stock}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{row.active ? 'Active' : 'Inactive'}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><Edit3 size={16} /></button><button onClick={() => remove(row.id)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td></tr> })}</tbody></table></div>
        <div className="flex justify-between border-t border-slate-100 px-5 py-4 text-sm"><span>{filtered.length} products</span><div className="flex gap-2"><button disabled={page===0} onClick={() => setPage(page-1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button disabled={page+1>=totalPages} onClick={() => setPage(page+1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div></div>
      </div>
      <AdminModal open={Boolean(modal)} title={modal?.type === 'edit' ? 'Edit product' : 'Add product'} onClose={() => setModal(null)} onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2 text-sm font-bold">Product name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">SKU<input required value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">Slug<input required value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">Category<select value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3"><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="text-sm font-bold">Price<input required type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">Stock<input required type="number" min="0" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="sm:col-span-2 text-sm font-bold">Image URL<input type="url" value={draft.imageUrl} onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" placeholder="https://example.com/product.jpg" /></label>{draft.imageUrl && <div className="sm:col-span-2"><p className="mb-1 text-xs font-bold text-slate-500">Preview</p><img src={draft.imageUrl} alt="preview" className="h-32 w-32 rounded-xl border object-cover" onError={(e) => { e.target.style.display = 'none' }} /></div>}<label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Active</label></div>
      </AdminModal>
    </div>
  )
}
