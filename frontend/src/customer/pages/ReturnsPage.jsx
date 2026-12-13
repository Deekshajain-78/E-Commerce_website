import { ArrowLeft, CheckCircle, Package, RefreshCw, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/format.js'

const RETURN_REASONS = [
  'Wrong size / fit issue',
  'Defective or damaged product',
  'Wrong item delivered',
  'Product not as described',
  'Changed my mind',
  'Better price available elsewhere',
  'Other',
]

export default function ReturnsPage() {
  const [step, setStep] = useState('policy')   // policy | form | success
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState('')
  const [selectedItem, setSelectedItem] = useState('')
  const [reason, setReason] = useState('')
  const [comments, setComments] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [refNumber, setRefNumber] = useState('')

  useEffect(() => {
    if (step !== 'form') return
    setLoadingOrders(true)
    orderService.getAll()
      .then((result) => {
        const returnable = result.filter((o) => o.status === 'DELIVERED' || o.status === 'PAID')
        setOrders(returnable)
      })
      .catch(() => setError('Unable to load orders.'))
      .finally(() => setLoadingOrders(false))
  }, [step])

  const selectedOrderObj = orders.find((o) => String(o.id) === selectedOrder)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedOrder) { setError('Please select an order.'); return }
    if (!reason) { setError('Please select a reason.'); return }
    setSubmitting(true)
    setError('')
    // Simulate return request (no backend endpoint yet — generates a ref number)
    await new Promise((r) => setTimeout(r, 1000))
    setRefNumber('RET-' + Date.now().toString().slice(-8))
    setStep('success')
    setSubmitting(false)
  }

  if (step === 'success') return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle size={40} />
      </div>
      <h1 className="mt-6 text-3xl font-black">Return requested</h1>
      <p className="mt-3 text-slate-500">Your return request has been submitted. Our team will review it within 24–48 hours.</p>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">Reference number</p>
        <p className="mt-1 text-xl font-black text-indigo-600">{refNumber}</p>
        <p className="mt-2 text-xs text-slate-400">Save this number for future reference.</p>
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/orders" className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white">View my orders</Link>
        <Link to="/products" className="rounded-full border border-slate-200 px-6 py-3 text-sm font-bold">Continue shopping</Link>
      </div>
    </main>
  )

  if (step === 'form') return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <button onClick={() => setStep('policy')} className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
        <ArrowLeft size={16} /> Back
      </button>
      <h1 className="mt-4 text-3xl font-black">Request a return</h1>
      <p className="mt-2 text-sm text-slate-500">Fill in the details below and we'll process your return within 24–48 hours.</p>

      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">

        {/* Order selection */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <label className="text-sm font-bold">Select order
            <select
              value={selectedOrder}
              onChange={(e) => { setSelectedOrder(e.target.value); setSelectedItem('') }}
              required
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400"
            >
              <option value="">— Choose an order —</option>
              {loadingOrders
                ? <option disabled>Loading orders...</option>
                : orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderNumber} · {new Date(o.placedAt).toLocaleDateString()} · {formatPrice(o.totalAmount)}
                    </option>
                  ))
              }
            </select>
          </label>

          {orders.length === 0 && !loadingOrders && (
            <p className="mt-3 text-sm text-slate-500">No eligible orders found. Only delivered orders can be returned.</p>
          )}
        </div>

        {/* Item selection */}
        {selectedOrderObj?.items?.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <label className="text-sm font-bold">Select item to return
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400"
              >
                <option value="">— All items in order —</option>
                {selectedOrderObj.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.productName} (Qty: {item.quantity})
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Reason */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <label className="text-sm font-bold">Reason for return
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-slate-400"
            >
              <option value="">— Select a reason —</option>
              {RETURN_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>

          <label className="mt-4 block text-sm font-bold">Additional comments (optional)
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={3}
              placeholder="Describe the issue in detail..."
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-slate-950 py-3 text-sm font-bold text-white disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit return request'}
        </button>
      </form>
    </main>
  )

  // Policy page (default)
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Returns & Refunds</p>
      <h1 className="mt-2 text-4xl font-black">Return policy</h1>
      <p className="mt-3 text-slate-500">We want you to be completely satisfied. If something isn't right, we'll make it easy to return.</p>

      {/* Policy cards */}
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[
          { icon: RefreshCw,   title: '30-day returns',      desc: 'Return any item within 30 days of delivery for a full refund.' },
          { icon: Truck,       title: 'Free return pickup',   desc: 'We arrange free pickup from your doorstep. No hassle.' },
          { icon: ShieldCheck, title: 'Full refund',          desc: 'Refund is credited to your original payment method within 5–7 days.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={22} /></div>
            <p className="mt-4 font-black">{title}</p>
            <p className="mt-2 text-sm text-slate-500">{desc}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="mt-12">
        <h2 className="text-xl font-black">How it works</h2>
        <ol className="mt-6 space-y-5">
          {[
            { n: '1', title: 'Submit a return request', desc: 'Select the order and item, choose your reason, and submit the form below.' },
            { n: '2', title: 'We review your request',  desc: 'Our team reviews within 24–48 hours and approves eligible returns.' },
            { n: '3', title: 'Free pickup arranged',    desc: 'A delivery partner picks up the item from your address.' },
            { n: '4', title: 'Refund processed',        desc: 'Refund is initiated within 2 business days of receiving the item.' },
          ].map(({ n, title, desc }) => (
            <li key={n} className="flex gap-4">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-950 text-sm font-black text-white">{n}</div>
              <div><p className="font-bold">{title}</p><p className="mt-1 text-sm text-slate-500">{desc}</p></div>
            </li>
          ))}
        </ol>
      </div>

      {/* Eligibility */}
      <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-black">Items not eligible for return</h2>
        <ul className="mt-4 space-y-2 text-sm text-slate-500">
          {['Items returned after 30 days of delivery', 'Used, washed, or damaged items', 'Innerwear and personal hygiene products', 'Items without original tags/packaging', 'Digital products and gift cards'].map((item) => (
            <li key={item} className="flex items-start gap-2"><span className="mt-1 text-red-400">✕</span>{item}</li>
          ))}
        </ul>
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <button
          onClick={() => setStep('form')}
          className="flex items-center justify-center gap-2 rounded-full bg-slate-950 px-8 py-3 text-sm font-bold text-white"
        >
          <Package size={18} /> Start a return
        </button>
        <Link to="/orders" className="flex items-center justify-center gap-2 rounded-full border border-slate-200 px-8 py-3 text-sm font-bold">
          View my orders
        </Link>
      </div>
    </main>
  )
}
