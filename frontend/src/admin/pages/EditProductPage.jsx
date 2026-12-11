import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminProducts } from '../../utils/adminMockData.js'

export default function EditProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = adminProducts.find((item) => item.id === Number(id)) || adminProducts[0]
  return (
    <div>
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft size={16} /> Back to products</Link>
      <h1 className="mt-4 text-3xl font-black">Edit product</h1>
      <form onSubmit={(event) => { event.preventDefault(); navigate('/admin/products') }} className="mt-7 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Product name<input required defaultValue={product.name} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label><label className="text-sm font-bold">SKU<input required defaultValue={product.sku} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label><label className="text-sm font-bold">Category<select defaultValue={product.category} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal"><option>Electronics</option><option>Fashion</option><option>Footwear</option><option>Home</option><option>Accessories</option></select></label><label className="text-sm font-bold">Price<input required type="number" min="0" step="0.01" defaultValue={product.price} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label><label className="text-sm font-bold">Stock<input required type="number" min="0" defaultValue={product.stock} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label></div>
        <div className="mt-6 flex justify-end gap-3"><Link to="/admin/products" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold">Cancel</Link><button className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white">Save changes</button></div>
      </form>
    </div>
  )
}
