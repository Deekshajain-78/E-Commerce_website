import { Check, CreditCard, LockKeyhole, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { formatPrice } from '../../utils/format.js'
import Input from '../../components/Input.jsx'

export default function CheckoutPage() {
  const { items, total } = useCart()
  const delivery = total >= 100 ? 0 : 8
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Secure checkout</p><h1 className="mt-2 text-4xl font-black">Checkout</h1></div>
      {items.length === 0 ? <div className="rounded-3xl bg-white py-20 text-center"><h2 className="text-xl font-bold">Your bag is empty</h2><Link to="/products" className="mt-5 inline-block rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Continue shopping</Link></div> : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3 border-b border-slate-100 pb-5"><MapPin size={20} /><h2 className="font-black">Delivery information</h2></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Input label="First name" /><Input label="Last name" /><div className="sm:col-span-2"><Input label="Email address" type="email" /></div><div className="sm:col-span-2"><Input label="Street address" /></div><Input label="City" /><Input label="Postal code" /></div></section>
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3 border-b border-slate-100 pb-5"><CreditCard size={20} /><h2 className="font-black">Payment</h2></div><div className="mt-5 grid gap-4"><Input label="Card number" placeholder="4242 4242 4242 4242" /><div className="grid grid-cols-2 gap-4"><Input label="Expiry" placeholder="MM / YY" /><Input label="Security code" placeholder="CVC" /></div></div></section>
          </form>
          <aside className="h-fit rounded-3xl bg-slate-950 p-6 text-white"><h2 className="font-black">Order summary</h2><div className="mt-5 max-h-64 space-y-4 overflow-auto">{items.map((item) => <div key={item.id} className="flex items-center gap-3"><img src={item.image} alt="" className="h-14 w-14 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.name}</p><p className="mt-1 text-xs text-slate-400">Qty {item.quantity}</p></div><span className="text-sm">{formatPrice(item.price * item.quantity)}</span></div>)}</div><div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm"><div className="flex justify-between text-slate-300"><span>Subtotal</span><span>{formatPrice(total)}</span></div><div className="flex justify-between text-slate-300"><span>Delivery</span><span>{delivery ? formatPrice(delivery) : 'Free'}</span></div><div className="flex justify-between pt-3 text-lg font-black"><span>Total</span><span>{formatPrice(total + delivery)}</span></div></div><button className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-black text-slate-950"><LockKeyhole size={16} /> Place demo order</button><p className="mt-3 flex items-center justify-center gap-1 text-xs text-slate-400"><Check size={13} /> No payment is processed</p></aside>
        </div>
      )}
    </main>
  )
}
