import { Link, useParams } from 'react-router-dom'
import { categoryService } from '../../services/categoryService.js'
import { useAsync } from '../../hooks/useAsync.js'
import { adaptProduct } from '../../utils/productAdapter.js'
import ProductCard from '../components/ProductCard.jsx'

export default function CategoryPage() {
  const { slug } = useParams()
  const categoriesRequest = useAsync(() => categoryService.getAll(), 'categories')
  const category = (categoriesRequest.data || []).find((item) => item.slug === slug)

  if (categoriesRequest.loading) return <main className="mx-auto max-w-7xl px-4 py-20 text-center text-slate-500">Loading category...</main>
  if (categoriesRequest.error) return <main className="mx-auto max-w-7xl px-4 py-20 text-center"><p className="font-bold text-red-700">Unable to load category</p><p className="mt-2 text-sm text-red-600">{categoriesRequest.error}</p></main>
  if (!category) return <main className="mx-auto max-w-7xl px-4 py-20 text-center"><h1 className="text-3xl font-black">Category not found</h1><Link to="/products" className="mt-5 inline-block text-sm font-bold underline">Browse all products</Link></main>

  return (
    <CategoryProducts category={category} />
  )
}

function CategoryProducts({ category }) {
  const productsRequest = useAsync(
    async () => {
      const page = await categoryService.getProducts(category.id, { page: 0, size: 100 })
      return (page?.content || []).map((product, index) => adaptProduct(product, index))
    },
    `category-products-${category.id}`,
  )

  return (
    <main>
      <section className="bg-slate-950 px-4 py-16 text-center text-white"><p className="text-xs font-bold uppercase tracking-[0.22em]">Explore</p><h1 className="mt-3 text-5xl font-black tracking-tight">{category.name}</h1>{category.description && <p className="mx-auto mt-4 max-w-xl text-slate-300">{category.description}</p>}</section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">{category.name} collection</p>
        {productsRequest.loading ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />)}</div>
          : productsRequest.error ? <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{productsRequest.error}</div>
          : productsRequest.data?.length ? <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{productsRequest.data.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          : <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">No products are available in this category yet.</div>}
      </section>
    </main>
  )
}
