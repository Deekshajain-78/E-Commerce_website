import { useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { categories, products } from '../../utils/mockData.js'

export default function ProductsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(200)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filtered = useMemo(() => {
    const result = products.filter((product) =>
      (category === 'All' || product.category === category)
      && product.name.toLowerCase().includes(query.toLowerCase())
      && product.price <= maxPrice,
    )
    if (sort === 'price-low') return [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') return [...result].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...result].sort((a, b) => b.rating - a.rating)
    return result
  }, [category, maxPrice, query, sort])

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-bold">Category</p>
        <div className="mt-3 space-y-2">
          {['All', ...categories.map((item) => item.name)].map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${category === item ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {item}<span>{item === 'All' ? products.length : products.filter((product) => product.category === item).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between"><p className="text-sm font-bold">Price</p><span className="text-sm text-slate-500">${maxPrice}</span></div>
        <input type="range" min="40" max="200" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="mt-4 w-full accent-slate-950" />
      </div>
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
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-11 rounded-full border border-slate-200 bg-white px-3 text-sm outline-none">
              <option value="featured">Featured</option><option value="price-low">Price: Low</option><option value="price-high">Price: High</option><option value="rating">Top rated</option>
            </select>
          </div>
          {filtered.length > 0 ? (
            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-20 text-center"><p className="font-bold">No products found</p><p className="mt-2 text-sm text-slate-500">Try a broader search or clear a filter.</p><button onClick={() => { setQuery(''); setCategory('All'); setMaxPrice(200) }} className="mt-5 text-sm font-bold underline">Clear filters</button></div>
          )}
        </div>
      </div>
      {filtersOpen && <div className="fixed inset-0 z-50 bg-slate-950/30 lg:hidden" onClick={() => setFiltersOpen(false)}><aside className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-auto rounded-t-3xl bg-white p-6" onClick={(event) => event.stopPropagation()}><div className="mb-6 flex justify-between"><p className="font-bold">Filters</p><button onClick={() => setFiltersOpen(false)}><X size={20} /></button></div>{filterPanel}</aside></div>}
    </main>
  )
}
