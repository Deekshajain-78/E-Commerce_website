/**
 * Download an array of objects as a CSV file.
 * @param {object[]} rows  - Array of plain objects
 * @param {string[]} cols  - Keys to include (in order)
 * @param {object}  labels - { key: 'Column Header' } map (optional)
 * @param {string}  filename
 */
export function exportCsv(rows, cols, labels = {}, filename = 'export.csv') {
  const header = cols.map((c) => labels[c] || c)
  const escape = (val) => {
    if (val == null) return ''
    const str = String(val).replace(/"/g, '""')
    return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str
  }
  const lines = [
    header.join(','),
    ...rows.map((row) => cols.map((c) => escape(row[c])).join(',')),
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
