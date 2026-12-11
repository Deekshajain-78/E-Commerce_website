import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function AddProductPage() {
  const navigate = useNavigate()
  return (
    <div>
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft size={16} /> Back to products</Link>
      <h1 className="mt-4 text-3xl font-black">Add product</h1>
      <form onSubmit={(event) => { event.preventDefault(); navigate('/admin/products') }} className="mt-7 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-bold sm:col-span-2">Product name<input required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="Product name" /></label>
          <label className="text-sm font-bold">SKU<input required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="SKU-001" /></label>
          <label className="text-sm font-bold">Category<select className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal"><option>Electronics</option><option>Fashion</option><option>Footwear</option><option>Home</option><option>Accessories</option></select></label>
          <label className="text-sm font-bold">Price<input required type="number" min="0" step="0.01" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="0.00" /></label>
          <label className="text-sm font-bold">Stock<input required type="number" min="0" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="0" /></label>
          <label className="text-sm font-bold sm:col-span-2">Description<textarea rows="5" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Describe the product" /></label>
        </div>
        <div className="mt-6 flex justify-end gap-3"><Link to="/admin/products" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold">Cancel</Link><button className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white">Create product</button></div>
      </form>
    </div>
  )
}
