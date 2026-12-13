import { ArrowLeft, ImageIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { categoryService } from '../../services/categoryService.js'
import { productService } from '../../services/productService.js'

export default function EditProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    sku: '',
    slug: '',
    categoryId: '',
    price: '',
    description: '',
    imageUrl: '',
    active: true,
  })

  useEffect(() => {
    Promise.all([
      productService.getById(id),
      categoryService.getAll(),
    ]).then(([product, cats]) => {
      setCategories(cats)
      setForm({
        name: product.name || '',
        sku: product.sku || '',
        slug: product.slug || '',
        categoryId: product.categoryId ? String(product.categoryId) : '',
        price: product.price != null ? String(product.price) : '',
        description: product.description || '',
        imageUrl: product.imageUrl || '',
        active: product.active ?? true,
      })
    }).catch(() => setError('Failed to load product.')).finally(() => setLoading(false))
  }, [id])

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await productService.update(id, {
        name: form.name.trim(),
        sku: form.sku.trim(),
        slug: form.slug.trim(),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        price: Number(form.price),
        description: form.description.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        active: form.active,
      })
      navigate('/admin/products')
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update product.')
      setSubmitting(false)
    }
  }

  if (loading) return <div className="mt-10 text-center text-sm text-slate-500">Loading product...</div>

  return (
    <div>
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
        <ArrowLeft size={16} /> Back to products
      </Link>
      <h1 className="mt-4 text-3xl font-black">Edit product</h1>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">

          <label className="text-sm font-bold sm:col-span-2">
            Product name
            <input required value={form.name} onChange={set('name')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400" />
          </label>

          <label className="text-sm font-bold">
            SKU
            <input required value={form.sku} onChange={set('sku')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400" />
          </label>

          <label className="text-sm font-bold">
            Slug
            <input required value={form.slug} onChange={set('slug')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400"
              pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$" />
          </label>

          <label className="text-sm font-bold">
            Category
            <select value={form.categoryId} onChange={set('categoryId')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400">
              <option value="">— Select category —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-bold">
            Price (₹)
            <input required type="number" min="0" step="0.01" value={form.price} onChange={set('price')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400" />
          </label>

          <label className="text-sm font-bold sm:col-span-2">
            Image URL
            <input type="url" value={form.imageUrl} onChange={set('imageUrl')}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400"
              placeholder="https://example.com/product.jpg" />
          </label>

          {form.imageUrl ? (
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-bold">Preview</p>
              <img src={form.imageUrl} alt="preview"
                className="h-40 w-40 rounded-xl border border-slate-200 object-cover"
                onError={(e) => { e.target.style.display = 'none' }} />
            </div>
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-300 sm:col-span-2">
              <ImageIcon size={36} />
            </div>
          )}

          <label className="text-sm font-bold sm:col-span-2">
            Description
            <textarea rows="4" value={form.description} onChange={set('description')}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" />
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-bold">
            <input type="checkbox" checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))} />
            Active (visible to customers)
          </label>

        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link to="/admin/products" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold">
            Cancel
          </Link>
          <button disabled={submitting}
            className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
