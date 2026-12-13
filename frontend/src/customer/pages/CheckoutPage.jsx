import { Banknote, Check, CreditCard, LockKeyhole, MapPin, Plus, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart.js'
import { addressService } from '../../services/addressService.js'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'
import Input from '../../components/Input.jsx'

const PAYMENT_METHODS = [
  {
    id: 'COD',
    label: 'Cash on Delivery',
    desc: 'Pay in cash when your order arrives.',
    icon: Banknote,
  },
  {
    id: 'UPI',
    label: 'UPI',
    desc: 'Pay using any UPI app — GPay, PhonePe, Paytm, etc.',
    icon: Smartphone,
  },
  {
    id: 'CARD',
    label: 'Credit / Debit Card',
    desc: 'Simulated card payment. No real card data is stored.',
    icon: CreditCard,
  },
]

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState([])
  const [addressId, setAddressId] = useState('')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [upiId, setUpiId] = useState('')
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateOrRegion: '',
    postalCode: '',
    countryCode: 'IN',
    defaultAddress: true,
  })
  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    addressService.getMyAddresses()
      .then((result) => {
        if (!active) return
        setAddresses(result)
        const defaultAddress = result.find((a) => a.defaultAddress) || result[0]
        if (defaultAddress) setAddressId(String(defaultAddress.id))
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load addresses')
      })
      .finally(() => { if (active) setLoadingAddresses(false) })
    return () => { active = false }
  }, [])

  const delivery = total >= 5000 ? 0 : 99
  const tax = Math.round(total * 0.18 * 100) / 100   // 18% GST
  const orderTotal = total + delivery + tax

  const createAddress = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const created = await addressService.createAddress(addressForm)
      setAddresses((cur) => [...cur, created])
      setAddressId(String(created.id))
      setShowAddressForm(false)
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Unable to save address')
    }
  }

  const placeOrder = async () => {
    if (!addressId) { setError('Please select or add a delivery address'); return }
    if (paymentMethod === 'UPI' && !upiId.trim()) { setError('Please enter your UPI ID'); return }
    setSubmitting(true)
    setError('')
    const idempotencyKey = crypto.randomUUID()
    try {
      const order = await orderService.checkout(Number(addressId), idempotencyKey, paymentMethod)
      await clearCart()
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (reason) {
      setError(reason?.response?.data?.message || 'Checkout could not be completed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Secure checkout</p>
        <h1 className="mt-2 text-4xl font-black">Checkout</h1>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl bg-white py-20 text-center">
          <h2 className="text-xl font-bold">Your bag is empty</h2>
          <Link to="/products" className="mt-5 inline-block rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            {/* ── Delivery address ── */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3"><MapPin size={20} /><h2 className="font-black">Delivery address</h2></div>
                <button type="button" onClick={() => setShowAddressForm(!showAddressForm)} className="flex items-center gap-2 text-sm font-bold text-indigo-600"><Plus size={16} /> Add address</button>
              </div>

              {loadingAddresses ? (
                <div className="mt-5 h-20 animate-pulse rounded-2xl bg-slate-100" />
              ) : addresses.length ? (
                <div className="mt-5 grid gap-3">
                  {addresses.map((address) => (
                    <label key={address.id} className={`cursor-pointer rounded-2xl border p-4 ${addressId === String(address.id) ? 'border-slate-950 ring-1 ring-slate-950' : 'border-slate-200'}`}>
                      <div className="flex gap-3">
                        <input type="radio" name="address" value={address.id} checked={addressId === String(address.id)} onChange={(e) => setAddressId(e.target.value)} />
                        <div>
                          <p className="font-bold">{address.recipientName} {address.defaultAddress && <span className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-[10px]">Default</span>}</p>
                          <p className="mt-1 text-sm text-slate-500">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
                          <p className="text-sm text-slate-500">{address.city}{address.stateOrRegion ? `, ${address.stateOrRegion}` : ''} {address.postalCode}, {address.countryCode}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">No saved addresses. Add one below.</p>
              )}

              {showAddressForm && (
                <form onSubmit={createAddress} className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <Input label="Recipient name" required value={addressForm.recipientName} onChange={(e) => setAddressForm({ ...addressForm, recipientName: e.target.value })} />
                  <Input label="Phone" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} />
                  <div className="sm:col-span-2"><Input label="Address line 1" required value={addressForm.addressLine1} onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })} /></div>
                  <div className="sm:col-span-2"><Input label="Address line 2 (optional)" value={addressForm.addressLine2} onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })} /></div>
                  <Input label="City" required value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} />
                  <Input label="State" value={addressForm.stateOrRegion} onChange={(e) => setAddressForm({ ...addressForm, stateOrRegion: e.target.value })} />
                  <Input label="PIN code" required value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} />
                  <Input label="Country code" required value={addressForm.countryCode} maxLength={2} onChange={(e) => setAddressForm({ ...addressForm, countryCode: e.target.value.toUpperCase() })} />
                  <div className="sm:col-span-2"><button className="h-11 rounded-full bg-slate-950 px-5 text-sm font-bold text-white">Save address</button></div>
                </form>
              )}
            </section>

            {/* ── Payment method ── */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
              <h2 className="font-black">Payment method</h2>
              <div className="mt-5 grid gap-3">
                {PAYMENT_METHODS.map(({ id, label, desc, icon: Icon }) => (
                  <label key={id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${paymentMethod === id ? 'border-slate-950 ring-1 ring-slate-950' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" name="payment" value={id} checked={paymentMethod === id} onChange={() => setPaymentMethod(id)} className="shrink-0" />
                    <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${paymentMethod === id ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="font-bold">{label}</p>
                      <p className="text-sm text-slate-500">{desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {/* UPI ID input */}
              {paymentMethod === 'UPI' && (
                <div className="mt-4">
                  <Input
                    label="UPI ID"
                    placeholder="yourname@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    required
                  />
                  <p className="mt-1 text-xs text-slate-400">e.g. 9876543210@gpay or name@paytm</p>
                </div>
              )}

              {/* COD note */}
              {paymentMethod === 'COD' && (
                <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  💵 Keep the exact amount ready at the time of delivery. Extra ₹49 COD handling fee may apply.
                </div>
              )}

              {/* Card note */}
              {paymentMethod === 'CARD' && (
                <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  🔒 This is a simulated payment. No real card details are collected or stored.
                </div>
              )}
            </section>
          </div>

          {/* ── Order summary sidebar ── */}
          <aside className="h-fit rounded-3xl bg-slate-950 p-6 text-white">
            <h2 className="font-black">Order summary</h2>
            <div className="mt-5 max-h-64 space-y-4 overflow-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img src={item.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.size && <span className="mr-1 rounded bg-white/10 px-1 py-0.5">Size: {item.size}</span>}
                      Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between text-slate-300"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between text-slate-300"><span>Delivery</span><span>{delivery === 0 ? 'Free' : formatPrice(delivery)}</span></div>
              <div className="flex justify-between text-slate-300"><span>GST (18%)</span><span>{formatPrice(tax)}</span></div>
              <div className="flex justify-between pt-3 text-lg font-black"><span>Total</span><span>{formatPrice(orderTotal)}</span></div>
            </div>
            <div className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-300">
              Payment: <span className="font-bold text-white">{PAYMENT_METHODS.find(p => p.id === paymentMethod)?.label}</span>
            </div>
            <button
              onClick={placeOrder}
              disabled={submitting || loadingAddresses}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-black text-slate-950 disabled:opacity-50"
            >
              <LockKeyhole size={16} /> {submitting ? 'Placing order...' : 'Place order'}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1 text-xs text-slate-400">
              <Check size={13} /> Safe & secure checkout
            </p>
          </aside>
        </div>
      )}
    </main>
  )
}
