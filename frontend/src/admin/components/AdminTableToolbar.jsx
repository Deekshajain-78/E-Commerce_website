import { Download, Filter, Plus, Search } from 'lucide-react'

export default function AdminTableToolbar({
  search,
  onSearch,
  onAdd,
  addLabel = 'Add item',
  filter,
  onFilter,
  filterOptions = [],
  onExport,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
        <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search..." className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-slate-400" />
      </div>
      {filterOptions.length > 0 && (
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <select value={filter} onChange={(event) => onFilter(event.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm outline-none">{filterOptions.map((option) => <option key={option}>{option}</option>)}</select>
        </div>
      )}
      {onExport && <button type="button" onClick={onExport} className="hidden h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold sm:flex"><Download size={16} /> Export</button>}
      {onAdd && <button type="button" onClick={onAdd} className="h-11 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white"><span className="flex items-center justify-center gap-2"><Plus size={17} /> {addLabel}</span></button>}
    </div>
  )
}
