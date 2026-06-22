const MONTH_NAMES = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

export function getAllDaysOfYear(year) {
  const days = []
  const d = new Date(year, 0, 1)
  while (d.getFullYear() === year) {
    days.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return days
}

export function getDayStatus(date) {
  const today = formatDate(new Date())
  const dateStr = formatDate(date)
  if (dateStr < today) return 'past'
  if (dateStr === today) return 'today'
  return 'future'
}

export function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getMonthIndex(date) {
  return date.getMonth()
}

export function getMonthName(index) {
  return MONTH_NAMES[index]
}
