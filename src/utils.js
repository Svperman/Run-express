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

const DEFAULT_DESCRIPTION = 'Location de voiture à La Réunion : citadines, SUV et berlines, prix TTC clairs, remise des clés à l’aéroport ou en ville. Réservation en 3 minutes.'

/** Description affichée par Google sous le titre de la page. */
export function usePageDescription(text) {
  useEffect(() => {
    let tag = document.querySelector('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.name = 'description'
      document.head.appendChild(tag)
    }
    tag.content = text || DEFAULT_DESCRIPTION
    return () => {
      tag.content = DEFAULT_DESCRIPTION
    }
  }, [text])
}
