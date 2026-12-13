import { Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productService } from '../../services/productService.js'
import { useAsync } from '../../hooks/useAsync.js'
import { adaptProduct } from '../../utils/productAdapter.js'
import ProductCard from '../components/ProductCard.jsx'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [term, setTerm] = useState(params.get('q') || '')
  const request = useAsync(
    async () => {
      const page = await productService.getAll({
        page: 0,
        size: 100,
        search: term.trim() || undefined,
        sortBy: 'name',
        sortDirection: 'ASC',
      })
      return (page?.content || []).map((product, index) => adaptProduct(product, index))
    },
    `search-${term}`,
  )

  const submit = (event) => {
    event.preventDefault()
    setParams(term ? { q: term } : {})
  }

  const results = request.data || []

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-black">Search</h1>
      <form onSubmit={submit} className="mt-7 flex max-w-2xl">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input value={term} onChange={(event) => setTerm(event.target.value)} className="h-14 w-full rounded-l-full border border-slate-200 bg-white pl-12 pr-4 outline-none focus:border-slate-400" placeholder="Search by product or category" />
        </label>
        <button className="rounded-r-full bg-slate-950 px-6 text-sm font-bold text-white">Search</button>
      </form>
      {request.loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />)}</div>
      ) : request.error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{request.error}</div>
      ) : (
        <>
          <p className="mt-8 text-sm text-slate-500">{results.length} result{results.length === 1 ? '' : 's'}{term && ` for "${term}"`}</p>
          {results.length ? (
            <div className="mt-5 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{results.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : (
            <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="font-bold">Nothing matched your search</p>
              <p className="mt-2 text-sm text-slate-500">Try a broader product name or category.</p>
            </div>
          )}
        </>
      )}
    </main>
  )
}
