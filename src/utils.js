import { useEffect } from 'react'

export const normalize = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-'’]/g, ' ').toLowerCase()

export const toISO = (d) => {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export const addDays = (iso, days) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

export const daysBetween = (start, end) =>
  Math.round((new Date(`${end}T12:00:00`) - new Date(`${start}T12:00:00`)) / 86400000)

export const formatDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR')

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Run Express` : 'Run Express - Location de voiture'
  }, [title])
}
