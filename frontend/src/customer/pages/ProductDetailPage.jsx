import { Heart, Minus, Plus, ShieldCheck, Star, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { useWishlist } from '../../hooks/useWishlist.js'
import { products } from '../../utils/mockData.js'
import { formatPrice } from '../../utils/format.js'
import ProductCard from '../components/ProductCard.jsx'

export default function ProductDetailPage() {
  const { id } = useParams()
  const product = products.find((item) => item.id === Number(id))
  const { addItem } = useCart()
  const { isSaved, toggle } = useWishlist()
  const [quantity, setQuantity] = useState(1)
  if (!product) return <main className="mx-auto max-w-7xl px-4 py-16"><h1 className="text-2xl font-bold">Product not found</h1><Link className="mt-4 inline-block text-brand" to="/products">Back to products</Link></main>
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-xs text-slate-500"><Link to="/">Home</Link> / <Link to="/products">Shop</Link> / <span className="text-slate-900">{product.name}</span></div>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-3 sm:grid-cols-2">
          <img src={product.image} alt={product.name} className="aspect-[4/5] w-full rounded-3xl object-cover sm:row-span-2" />
          <div className="grid aspect-square place-items-center rounded-3xl bg-slate-100 text-8xl">{product.emoji}</div>
          <div className="grid aspect-square place-items-center rounded-3xl bg-indigo-50"><Star size={72} strokeWidth={1} className="text-indigo-300" /></div>
        </div>
        <div className="lg:sticky lg:top-28 lg:h-fit">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">{product.category}</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">{product.name}</h1>
          <div className="mt-4 flex items-center gap-3"><div className="flex">{[1,2,3,4,5].map((star) => <Star key={star} size={16} fill={star <= Math.round(product.rating) ? '#f59e0b' : 'none'} className="text-amber-500" />)}</div><span className="text-sm text-slate-500">{product.rating} ({product.reviews} reviews)</span></div>
          <div className="mt-6 flex items-baseline gap-3"><span className="text-3xl font-black">{formatPrice(product.price)}</span>{product.oldPrice && <span className="text-lg text-slate-400 line-through">{formatPrice(product.oldPrice)}</span>}</div>
          <p className="mt-6 leading-7 text-slate-600">{product.description}</p>
          <div className="mt-7"><p className="mb-3 text-sm font-bold">Colour</p><div className="flex gap-2">{product.colors.map((color) => <button key={color} style={{ backgroundColor: color }} className="h-8 w-8 rounded-full border-2 border-white shadow ring-1 ring-slate-200" aria-label={`Colour ${color}`} />)}</div></div>
          <div className="mt-7 flex gap-3">
            <div className="flex h-12 items-center rounded-full border border-slate-200 bg-white"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-full w-10 place-items-center"><Minus size={16} /></button><span className="w-8 text-center text-sm font-bold">{quantity}</span><button onClick={() => setQuantity(quantity + 1)} className="grid h-full w-10 place-items-center"><Plus size={16} /></button></div>
            <button onClick={() => { for (let i = 0; i < quantity; i += 1) addItem(product) }} className="h-12 flex-1 rounded-full bg-slate-950 px-5 text-sm font-bold text-white">Add to bag</button>
            <button onClick={() => toggle(product.id)} className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border ${isSaved(product.id) ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200'}`} aria-label="Wishlist"><Heart size={19} fill={isSaved(product.id) ? 'currentColor' : 'none'} /></button>
          </div>
          <div className="mt-6 space-y-3 rounded-2xl bg-white p-4 text-sm"><div className="flex items-center gap-3"><Truck size={18} /><span>Free delivery in 3–5 working days</span></div><div className="flex items-center gap-3"><ShieldCheck size={18} /><span>30-day easy returns</span></div></div>
        </div>
      </div>
      <section className="mt-20"><div className="flex items-end justify-between"><h2 className="text-2xl font-black">You may also like</h2><Link to="/products" className="text-sm font-bold">View all</Link></div><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.filter((item) => item.id !== product.id).slice(0, 4).map((item) => <ProductCard key={item.id} product={item} />)}</div></section>
    </main>
  )
}
