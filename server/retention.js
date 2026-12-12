import { hdel, hset } from './store.js'

// Durées annoncées dans la politique de confidentialité (src/pages/Legal.jsx).
const DAY = 86400000
const PHONE_DAYS = 90 // téléphone supprimé 3 mois après la fin de la location
const RESA_YEARS_SMALL = 3 // réservations < 120 €
const RESA_YEARS_BIG = 10 // réservations ≥ 120 € (art. L213-1 Code de la consommation)
const MESSAGE_DAYS = 365

const endOf = (r) => new Date(`${r.endDate}T${r.endTime || '19:00'}:00`).getTime()

/** Supprime ou allège les données dont la durée de conservation est dépassée. */
export async function purgeExpired(reservations, messages, now = Date.now()) {
  const keptResa = []
  for (const r of reservations) {
    const age = now - (Number.isFinite(endOf(r)) ? endOf(r) : new Date(r.createdAt).getTime())
    const years = r.total >= 120 ? RESA_YEARS_BIG : RESA_YEARS_SMALL
    if (age > years * 365 * DAY) {
      await hdel('rx:reservations', r.id)
      continue
    }
    if (r.phone && age > PHONE_DAYS * DAY) {
      const lighter = { ...r, phone: '' }
      await hset('rx:reservations', r.id, lighter)
      keptResa.push(lighter)
      continue
    }
    keptResa.push(r)
  }
  const keptMsg = []
  for (const m of messages) {
    if (now - new Date(m.createdAt).getTime() > MESSAGE_DAYS * DAY) await hdel('rx:messages', m.id)
    else keptMsg.push(m)
  }
  return { reservations: keptResa, messages: keptMsg }
}
