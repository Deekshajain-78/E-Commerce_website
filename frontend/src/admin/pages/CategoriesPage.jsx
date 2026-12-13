import { useEffect, useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import { categoryService } from '../../services/categoryService.js'
import AdminModal from '../components/AdminModal.jsx'
import AdminTableToolbar from '../components/AdminTableToolbar.jsx'

export default function CategoriesPage() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [draft, setDraft] = useState({ name: '', slug: '', description: '', active: true, parentId: '' })
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setRows(await categoryService.getAll())
      setError('')
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to load categories')
    }
  }
  useEffect(() => {
    let active = true
    categoryService.getAll()
      .then((result) => {
        if (active) setRows(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load categories')
      })
    return () => {
      active = false
    }
  }, [])

  const openCreate = () => {
    setDraft({ name: '', slug: '', description: '', active: true, parentId: '' })
    setModal({ type: 'create' })
  }
  const openEdit = (row) => {
    setDraft({ name: row.name, slug: row.slug, description: row.description || '', active: row.active, parentId: row.parentId || '' })
    setModal({ type: 'edit', id: row.id })
  }
  const submit = async (event) => {
    event.preventDefault()
    const payload = { ...draft, parentId: draft.parentId ? Number(draft.parentId) : null }
    try {
      if (modal.type === 'create') await categoryService.create(payload)
      else await categoryService.update(modal.id, payload)
      setModal(null)
      load()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to save category')
    }
  }
  const remove = async (id) => {
    try {
      await categoryService.remove(id)
      load()
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Category is in use and cannot be deleted')
    }
  }

  const filtered = rows.filter((row) => `${row.name} ${row.slug}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Catalog</p><h1 className="mt-1 text-3xl font-black">Categories</h1></div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><AdminTableToolbar search={search} onSearch={setSearch} onAdd={openCreate} addLabel="Add category" /></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="px-5 py-3">Category</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Parent</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 font-bold">{row.name}</td><td className="px-5 py-4 text-sm text-slate-500">/{row.slug}</td><td className="px-5 py-4 text-sm">{row.parentName || '-'}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{row.active ? 'Active' : 'Inactive'}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><Edit3 size={16} /></button><button onClick={() => remove(row.id)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div></div>
      <AdminModal open={Boolean(modal)} title={modal?.type === 'edit' ? 'Edit category' : 'Add category'} onClose={() => setModal(null)} onSubmit={submit}>
        <div className="grid gap-4"><label className="text-sm font-bold">Category name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">Slug<input required value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3" /></label><label className="text-sm font-bold">Description<textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-2 min-h-24 w-full rounded-xl border px-3 py-3" /></label><label className="text-sm font-bold">Parent<select value={draft.parentId} onChange={(event) => setDraft({ ...draft, parentId: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3"><option value="">No parent</option>{rows.filter((row) => row.id !== modal?.id).map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label><label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Active</label></div>
      </AdminModal>
    </div>
  )
}
