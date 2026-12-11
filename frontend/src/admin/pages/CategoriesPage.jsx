import { useMemo, useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import { categories } from '../../utils/mockData.js'
import AdminModal from '../components/AdminModal.jsx'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function CategoriesPage() {
  const [rows, setRows] = useState(categories.map((category) => ({ ...category, productCount: [18,12,16,14,21][category.id - 1] || 0 })))
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [draft, setDraft] = useState({ name: '', slug: '' })
  const filtered = useMemo(() => rows.filter((row) => row.name.toLowerCase().includes(search.toLowerCase()) || row.slug.includes(search.toLowerCase())), [rows, search])
  const submit = (event) => {
    event.preventDefault()
    if (modal.type === 'create') setRows((current) => [...current, { id: Date.now(), name: draft.name, slug: draft.slug, productCount: 0, description: '', image: '' }])
    else setRows((current) => current.map((row) => row.id === modal.id ? { ...row, ...draft } : row))
    setModal(null)
  }
  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Catalog</p><h1 className="mt-1 text-3xl font-black">Categories</h1></div>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} onAdd={() => { setDraft({ name: '', slug: '' }); setModal({ type: 'create' }) }} addLabel="Add category" /></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Category</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Products</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><div className="flex items-center gap-3">{row.image ? <img src={row.image} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <div className="h-11 w-11 rounded-xl bg-slate-100" />}<p className="font-bold">{row.name}</p></div></td><td className="px-5 py-4 text-sm text-slate-500">/{row.slug}</td><td className="px-5 py-4 text-sm font-bold">{row.productCount}</td><td className="px-5 py-4"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">Active</span></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button onClick={() => { setDraft({ name: row.name, slug: row.slug }); setModal({ type: 'edit', id: row.id }) }} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><Edit3 size={16} /></button><button onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div></div>
      <AdminModal open={Boolean(modal)} title={modal?.type === 'edit' ? 'Edit category' : 'Add category'} onClose={() => setModal(null)} onSubmit={submit} submitLabel={modal?.type === 'edit' ? 'Update category' : 'Create category'}><div className="grid gap-4"><label className="text-sm font-bold">Category name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value, slug: draft.slug || event.target.value.toLowerCase().replaceAll(' ', '-') })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" required /></label><label className="text-sm font-bold">Slug<input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" required /></label></div></AdminModal>
    </div>
  )
}
