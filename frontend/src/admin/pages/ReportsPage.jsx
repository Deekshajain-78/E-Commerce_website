import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { adminService } from '../../services/adminService.js'
import { formatPrice } from '../../utils/format.js'

export default function ReportsPage() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminService.getSummary()
      .then((result) => {
        if (active) setSummary(result)
      })
      .catch((reason) => {
        if (active) setError(reason?.response?.data?.message || 'Unable to load sales report')
      })
    return () => {
      active = false
    }
  }, [])

  const sales = summary?.salesSeries || []
  const categorySales = summary?.categorySales || []
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Analytics</p><h1 className="mt-1 text-3xl font-black">Sales reports</h1></div><button onClick={() => window.print()} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold"><Download size={17} /> Export report</button></div>
      {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="mt-7 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Gross sales</p><p className="mt-2 text-2xl font-black">{formatPrice(summary?.totalSales || 0)}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Total orders</p><p className="mt-2 text-2xl font-black">{summary?.totalOrders || 0}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Average order</p><p className="mt-2 text-2xl font-black">{formatPrice(summary?.averageOrderValue || 0)}</p></div></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Revenue trend</h2><div className="mt-8 flex h-72 items-end gap-2">{sales.map((point) => { const max = Math.max(...sales.map((item) => Number(item.revenue) || 0), 1); const height = Math.max(4, (Number(point.revenue) / max) * 100); return <div key={point.period} className="flex min-w-0 flex-1 flex-col items-center"><div className="w-full rounded-t-lg bg-indigo-400" style={{ height: `${height}%` }} title={formatPrice(point.revenue)} /><span className="mt-2 text-[9px] text-slate-400">{point.period.slice(5)}</span></div> })}</div></section><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-black">Top categories</h2><div className="mt-6 space-y-5">{categorySales.map((item) => <div key={item.category} className="flex justify-between gap-3"><p className="text-sm font-bold">{item.category}</p><p className="text-sm text-slate-500">{formatPrice(item.revenue)}</p></div>)}</div></section></div>
    </div>
  )
}
