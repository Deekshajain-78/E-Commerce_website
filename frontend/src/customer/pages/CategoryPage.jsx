import { useParams, Link } from 'react-router-dom'
import { categories, products } from '../../utils/mockData.js'
import ProductCard from '../components/ProductCard.jsx'

export default function CategoryPage() {
  const { slug } = useParams()
  const category = categories.find((item) => item.slug === slug)
  if (!category) return <main className="mx-auto max-w-7xl px-4 py-20 text-center"><h1 className="text-3xl font-black">Category not found</h1><Link to="/products" className="mt-5 inline-block text-sm font-bold underline">Browse all products</Link></main>
  const matches = products.filter((product) => product.categoryId === category.id)
  return (
    <main>
      <section className="relative h-[340px] overflow-hidden bg-slate-950">
        <img src={category.image} alt="" className="h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 grid place-items-center text-center text-white"><div><p className="text-xs font-bold uppercase tracking-[0.22em]">Explore</p><h1 className="mt-3 text-5xl font-black tracking-tight">{category.name}</h1></div></div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">{matches.length} products</p><h2 className="mt-2 text-3xl font-black">The {category.name} edit</h2></div><Link to="/products" className="text-sm font-bold underline">View all</Link></div>
        {matches.length ? <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{matches.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">No products are available in this category yet.</div>}
      </section>
    </main>
  )
}
