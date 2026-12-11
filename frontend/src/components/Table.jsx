export default function Table({ columns, rows, keyField = 'id' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead><tr>{columns.map((column) => <th key={column.key} className="border-b border-slate-200 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{column.label}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row[keyField]} className="border-b border-slate-100 last:border-0">{columns.map((column) => <td key={column.key} className="px-4 py-3 text-sm text-slate-700">{column.render ? column.render(row) : row[column.key]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
