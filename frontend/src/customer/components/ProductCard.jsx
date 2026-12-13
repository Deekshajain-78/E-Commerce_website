import { Heart, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { useWishlist } from '../../hooks/useWishlist.js'
import { formatPrice } from '../../utils/format.js'

export default function ProductCard({ product, className = '' }) {
  const { addItem } = useCart()
  const { isSaved, toggle } = useWishlist()

  return (
    <article className={`group ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100">
        <Link to={`/products/${product.id}`} className="block h-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        </Link>
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-900 shadow-sm">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggle(product.id)}
          className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full shadow-sm transition ${
            isSaved(product.id) ? 'bg-slate-950 text-white' : 'bg-white text-slate-700 hover:text-red-500'
          }`}
          aria-label={isSaved(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={18} fill={isSaved(product.id) ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          onClick={() => {
            if (product.sizeType && product.sizeType !== 'none') {
              window.location.href = `/products/${product.id}`
            } else {
              addItem(product).catch(() => {})
            }
          }}
          className="absolute bottom-3 left-3 right-3 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <ShoppingBag size={17} /> {product.sizeType && product.sizeType !== 'none' ? 'Select size' : 'Add to bag'}
        </button>
      </div>
      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{product.category}</p>
            <Link to={`/products/${product.id}`}>
              <h3 className="mt-1.5 font-bold text-slate-900 transition hover:text-indigo-600">{product.name}</h3>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-600">
            <Star size={13} fill="#f59e0b" className="text-amber-500" /> {product.rating}
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-bold text-slate-950">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="text-sm text-slate-400 line-through">{formatPrice(product.oldPrice)}</span>}
        </div>
      </div>
    </article>
  )
}
