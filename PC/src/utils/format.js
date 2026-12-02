const pad = (n) => String(n).padStart(2, '0')

export const fmtDate = (input) => {
  if (!input) return '—'
  const d = input instanceof Date ? input : new Date(String(input).replace(/-/g, '/'))
  if (Number.isNaN(d.getTime())) return String(input)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const fmtDateTime = (input) => {
  if (!input) return '—'
  const d = input instanceof Date ? input : new Date(String(input).replace(/-/g, '/'))
  if (Number.isNaN(d.getTime())) return String(input)
  return `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const fmtMoney = (value, digits = 2) => {
  const n = Number(value) || 0
  return `¥${n.toLocaleString('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })}`
}

export const fmtNumber = (value) => (Number(value) || 0).toLocaleString('zh-CN')

export const fmtShortMoney = (value) => {
  const n = Number(value) || 0
  if (Math.abs(n) >= 10000) return `¥${(n / 10000).toFixed(1)}万`
  return `¥${n.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`
}

export const downloadCsv = (filename, headers, rows) => {
  const escape = (cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`
  const content = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
