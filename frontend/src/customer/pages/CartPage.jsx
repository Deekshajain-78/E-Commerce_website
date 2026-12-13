import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { formatPrice } from '../../utils/format.js'

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, total, loading, error } = useCart()
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Your bag</p>
      <div className="flex items-end justify-between">
        <h1 className="mt-2 text-4xl font-black">Shopping cart</h1>
        {items.length > 0 && <button onClick={clearCart} disabled={loading} className="text-sm font-bold text-red-600 disabled:opacity-50">Clear cart</button>}
      </div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
          <ShoppingBag className="mx-auto text-slate-300" size={44} />
          <h2 className="mt-4 text-xl font-bold">Your bag is empty</h2>
          <p className="mt-2 text-sm text-slate-500">Discover our latest everyday essentials.</p>
          <Link to="/products" className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-5">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-5">
                {item.image ? <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" /> : <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-indigo-50 text-3xl">{item.emoji || '🛍️'}</div>}
                <div className="min-w-0 flex-1"><p className="font-bold text-ink">{item.name}</p><p className="text-sm text-slate-500">{item.size && <span className="mr-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold">Size: {item.size}</span>}{formatPrice(item.price)}</p></div>
                <div className="flex h-10 items-center rounded-full border border-slate-200"><button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid h-full w-9 place-items-center"><Minus size={14} /></button><span className="w-7 text-center text-sm font-bold">{item.quantity}</span><button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid h-full w-9 place-items-center"><Plus size={14} /></button></div>
                <button onClick={() => removeItem(item.id)} className="grid h-10 w-10 place-items-center text-slate-400 hover:text-red-600" aria-label={`Remove ${item.name}`}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-ink">Order summary</h2>
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm"><div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{formatPrice(total)}</span></div><div className="flex justify-between"><span className="text-slate-500">Delivery</span><span>{total >= 5000 ? 'Free' : formatPrice(99)}</span></div><div className="flex justify-between pt-3 text-base font-black"><span>Total</span><span>{formatPrice(total + (total >= 5000 ? 0 : 99))}</span></div></div>
            <Link to="/checkout" className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  )
}
