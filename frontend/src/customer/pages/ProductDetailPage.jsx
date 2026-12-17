import { Heart, Minus, Plus, ShieldCheck, Star, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { useWishlist } from '../../hooks/useWishlist.js'
import { productService } from '../../services/productService.js'
import { useAsync } from '../../hooks/useAsync.js'
import { adaptProduct } from '../../utils/productAdapter.js'
import { formatPrice } from '../../utils/format.js'

const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const SHOE_SIZES = ['6', '7', '8', '9', '10', '11']

export default function ProductDetailPage() {
  const { id } = useParams()
  const { addItem } = useCart()
  const { isSaved, toggle } = useWishlist()
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState(null)
  const [sizeError, setSizeError] = useState('')
  const { data, loading, error } = useAsync(() => productService.getById(id), `product-${id}`)
  const product = data ? adaptProduct(data) : null

  const sizes = product?.sizeType === 'clothing' ? CLOTHING_SIZES
    : product?.sizeType === 'shoe' ? SHOE_SIZES
    : []

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) {
      setSizeError('Please select a size')
      return
    }
    setSizeError('')
    addItem(product, quantity, selectedSize).catch(() => {})
  }

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="grid animate-pulse gap-10 lg:grid-cols-2"><div className="aspect-square rounded-3xl bg-slate-200" /><div><div className="h-8 w-2/3 rounded bg-slate-200" /><div className="mt-5 h-5 w-1/3 rounded bg-slate-200" /><div className="mt-8 h-32 rounded bg-slate-200" /></div></div></main>
  if (error) return <main className="mx-auto max-w-7xl px-4 py-16 text-center"><h1 className="text-2xl font-black">Unable to load product</h1><p className="mt-2 text-sm text-red-600">{error}</p><Link className="mt-5 inline-block text-sm font-bold underline" to="/products">Back to products</Link></main>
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
          <div className="mt-4 flex items-center gap-3">
            <div className="flex">{[1,2,3,4,5].map((star) => <Star key={star} size={16} fill={star <= Math.round(product.rating) ? '#f59e0b' : 'none'} className="text-amber-500" />)}</div>
            <span className="text-sm text-slate-500">{product.rating} reviews</span>
          </div>
          <div className="mt-6 flex items-baseline gap-3"><span className="text-3xl font-black">{formatPrice(product.price)}</span></div>
          <p className="mt-6 leading-7 text-slate-600">{product.description || 'A carefully selected product from the NaxoKart collection.'}</p>
          <div className="mt-7"><p className="mb-3 text-sm font-bold">Availability</p><span className={`rounded-full px-3 py-1 text-xs font-bold ${product.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{product.active ? 'In stock' : 'Unavailable'}</span></div>

          {sizes.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">
                  {product.sizeType === 'shoe' ? 'Shoe size (UK)' : 'Size'}
                </p>
                {selectedSize && <span className="text-sm font-bold text-indigo-600">Selected: {selectedSize}</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => { setSelectedSize(size); setSizeError('') }}
                    className={`h-10 min-w-[2.75rem] rounded-xl border px-3 text-sm font-bold transition ${
                      selectedSize === size
                        ? 'border-slate-950 bg-slate-950 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && <p className="mt-2 text-xs font-bold text-red-500">{sizeError}</p>}
            </div>
          )}

          <div className="mt-7 flex gap-3">
            <div className="flex h-12 items-center rounded-full border border-slate-200 bg-white">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-full w-10 place-items-center"><Minus size={16} /></button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="grid h-full w-10 place-items-center"><Plus size={16} /></button>
            </div>
            <button
              disabled={!product.active}
              onClick={handleAddToCart}
              className="h-12 flex-1 rounded-full bg-slate-950 px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add to bag
            </button>
            <button
              onClick={() => toggle(product.id)}
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border ${isSaved(product.id) ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200'}`}
              aria-label="Wishlist"
            >
              <Heart size={19} fill={isSaved(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="mt-6 space-y-3 rounded-2xl bg-white p-4 text-sm">
            <div className="flex items-center gap-3"><Truck size={18} /><span>Free delivery in 3–5 working days</span></div>
            <div className="flex items-center gap-3"><ShieldCheck size={18} /><span>30-day easy returns</span></div>
          </div>
        </div>
      </div>
    </main>
  )
}
