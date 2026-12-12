// Mêmes règles que le site (src/search.jsx) : jours facturés par tranche de 24 h, agence de 7 h à 19 h.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^(0[7-9]|1[0-9]):(00|30)$/

export function rentalDays(startDate, startTime, endDate, endTime) {
  if (!DATE_RE.test(startDate || '') || !DATE_RE.test(endDate || '')) return 0
  if (!TIME_RE.test(startTime || '') || !TIME_RE.test(endTime || '')) return 0
  if (startTime === '19:30' || endTime === '19:30') return 0
  const ms = new Date(`${endDate}T${endTime}:00`) - new Date(`${startDate}T${startTime}:00`)
  if (!Number.isFinite(ms)) return 0
  return ms > 0 ? Math.max(1, Math.ceil(ms / 86400000)) : 0
}
