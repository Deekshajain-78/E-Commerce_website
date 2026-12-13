import { ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { categoryService } from '../../services/categoryService.js'
import { productService } from '../../services/productService.js'
import { useAsync } from '../../hooks/useAsync.js'
import { adaptProduct } from '../../utils/productAdapter.js'

export default function HomePage() {
  const categoriesRequest = useAsync(() => categoryService.getAll(), 'categories')
  const productsRequest = useAsync(
    async () => {
      const page = await productService.getAll({ page: 0, size: 8, sortBy: 'name', sortDirection: 'ASC', available: true })
      return (page?.content || []).map((product, index) => adaptProduct(product, index))
    },
    'home-products',
  )
  const categories = categoriesRequest.data || []
  const products = productsRequest.data || []
  return (
    <main>
      <section className="relative isolate overflow-hidden bg-slate-950">
        <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=88" alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
        <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-xl text-white">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-indigo-300">The new season</p>
            <h1 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-7xl">Objects for<br />modern living.</h1>
            <p className="mt-6 max-w-md text-base leading-7 text-slate-200 sm:text-lg">Explore a curated edit of everyday essentials, selected for quality, utility and enduring style.</p>
            <Link to="/products" className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-indigo-100">Shop the collection <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-100 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-5 sm:justify-center"><Truck size={20} /><div><p className="text-sm font-bold">Free delivery</p><p className="text-xs text-slate-500">On orders over ₹5,000</p></div></div>
          <div className="flex items-center gap-3 py-5 sm:justify-center"><RotateCcw size={20} /><div><p className="text-sm font-bold">Easy returns</p><p className="text-xs text-slate-500">Within 30 days</p></div></div>
          <div className="flex items-center gap-3 py-5 sm:justify-center"><ShieldCheck size={20} /><div><p className="text-sm font-bold">Secure checkout</p><p className="text-xs text-slate-500">Protected payments</p></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Discover</p><h2 className="mt-2 text-3xl font-black tracking-tight">Shop by category</h2></div><Link to="/products" className="hidden items-center gap-2 text-sm font-bold sm:flex">All categories <ArrowRight size={16} /></Link></div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categoriesRequest.loading && [1,2,3,4,5].map((item) => <div key={item} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />)}
          {!categoriesRequest.loading && categories.map((category) => (
            <Link key={category.id} to={`/category/${category.slug}`} className="group">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100"><img src={`https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85`} alt={category.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
              <h3 className="mt-3 font-bold">{category.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{category.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Curated selection</p><h2 className="mt-2 text-3xl font-black tracking-tight">Popular right now</h2></div><Link to="/products" className="flex items-center gap-2 text-sm font-bold">View all <ArrowRight size={16} /></Link></div>
          {productsRequest.loading ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />)}</div>
            : productsRequest.error ? <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{productsRequest.error}</div>
            : products.length ? <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div>
            : <div className="mt-8 rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500">No products are available yet.</div>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-indigo-100 md:grid-cols-2">
          <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85" alt="Curated fashion collection" className="h-72 w-full object-cover md:h-full" />
          <div className="flex flex-col justify-center p-8 sm:p-12"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Seasonal edit</p><h2 className="mt-3 text-4xl font-black tracking-tight">Style, simplified.</h2><p className="mt-4 max-w-md text-slate-600">Timeless silhouettes and refined details for an effortless wardrobe.</p><Link to="/category/fashion" className="mt-7 inline-flex items-center gap-2 self-start rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Explore fashion <ArrowRight size={16} /></Link></div>
        </div>
      </section>
    </main>
  )
}
