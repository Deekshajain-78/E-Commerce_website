import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { categoryService } from '../../services/categoryService.js'
import { productService } from '../../services/productService.js'
import { useAsync } from '../../hooks/useAsync.js'
import { adaptProduct } from '../../utils/productAdapter.js'

export default function ProductsPage() {
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sort, setSort] = useState('name')
  const [direction, setDirection] = useState('ASC')
  const [maxPrice, setMaxPrice] = useState('')
  const [available, setAvailable] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categoriesRequest = useAsync(() => categoryService.getAll(), 'categories')
  const productsRequest = useAsync(
    async () => {
      const params = {
        page: 0,
        size: 100,
        sortBy: sort,
        sortDirection: direction,
      }
      if (query.trim()) params.search = query.trim()
      if (categoryId) params.categoryId = categoryId
      if (maxPrice) params.maxPrice = maxPrice
      if (available !== null) params.available = available
      const page = await productService.getAll(params)
      const values = page?.content || []
      return values.map((product, index) => adaptProduct(product, index))
    },
    JSON.stringify([query, categoryId, sort, direction, maxPrice, available]),
  )

  const categories = categoriesRequest.data || []
  const filtered = productsRequest.data || []

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-bold">Category</p>
        <div className="mt-3 space-y-2">
          <button type="button" onClick={() => setCategoryId('')} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${categoryId === '' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>All<span>{filtered.length}</span></button>
          {categories.map((category) => (
            <button key={category.id} type="button" onClick={() => setCategoryId(String(category.id))} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${categoryId === String(category.id) ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{category.name}<span>›</span></button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between"><p className="text-sm font-bold">Maximum price</p><span className="text-sm text-slate-500">{maxPrice ? `₹${maxPrice}` : 'Any'}</span></div>
        <input type="range" min="0" max="1000" step="10" value={maxPrice || 1000} onChange={(event) => setMaxPrice(event.target.value === '1000' ? '' : event.target.value)} className="mt-4 w-full accent-slate-950" />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={available === true} onChange={(event) => setAvailable(event.target.checked ? true : null)} /> Available only</label>
    </div>
  )

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Collection</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">All products</h1>
      </div>
      <div className="mt-8 flex gap-10">
        <aside className="hidden w-56 shrink-0 lg:block">{filterPanel}</aside>
        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center gap-3">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this collection" className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm outline-none focus:border-slate-400" />
            <button type="button" onClick={() => setFiltersOpen(true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white lg:hidden" aria-label="Open filters"><SlidersHorizontal size={18} /></button>
            <select value={`${sort}:${direction}`} onChange={(event) => { const [nextSort, nextDirection] = event.target.value.split(':'); setSort(nextSort); setDirection(nextDirection) }} className="h-11 rounded-full border border-slate-200 bg-white px-3 text-sm outline-none">
              <option value="name:ASC">Name: A–Z</option>
              <option value="name:DESC">Name: Z–A</option>
              <option value="price:ASC">Price: Low</option>
              <option value="price:DESC">Price: High</option>
            </select>
          </div>
          {categoriesRequest.error && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Categories could not be loaded. Product filters may be limited.</div>}
          {productsRequest.loading ? (
            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3,4,5,6].map((item) => <div key={item} className="animate-pulse"><div className="aspect-[4/5] rounded-2xl bg-slate-200" /><div className="mt-4 h-4 w-2/3 rounded bg-slate-200" /><div className="mt-2 h-4 w-1/3 rounded bg-slate-200" /></div>)}</div>
          ) : productsRequest.error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 py-16 text-center"><p className="font-bold text-red-700">Unable to load products</p><p className="mt-2 text-sm text-red-600">{productsRequest.error}</p><button onClick={() => window.location.reload()} className="mt-5 text-sm font-bold underline">Try again</button></div>
          ) : filtered.length ? (
            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-20 text-center"><p className="font-bold">No products found</p><p className="mt-2 text-sm text-slate-500">Try a broader search or clear a filter.</p><button onClick={() => { setQuery(''); setCategoryId(''); setMaxPrice(''); setAvailable(true) }} className="mt-5 text-sm font-bold underline">Clear filters</button></div>
          )}
        </div>
      </div>
      {filtersOpen && <div className="fixed inset-0 z-50 bg-slate-950/30 lg:hidden" onClick={() => setFiltersOpen(false)}><aside className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-auto rounded-t-3xl bg-white p-6" onClick={(event) => event.stopPropagation()}><div className="mb-6 flex justify-between"><p className="font-bold">Filters</p><button onClick={() => setFiltersOpen(false)}><X size={20} /></button></div>{filterPanel}</aside></div>}
    </main>
  )
}
