import { HttpError, route } from '../server/http.js'
import { getFleet } from '../server/fleet.js'
import { rentalDays } from '../server/rental.js'
import { unavailableIds } from '../server/availability.js'
import { hvalues, storeConfigured } from '../server/store.js'

// Véhicules déjà loués sur une période (aucune donnée personnelle renvoyée).
export default route(['GET'], async (req) => {
  const { startDate, startTime, endDate, endTime } = req.query
  if (!rentalDays(startDate, startTime, endDate, endTime)) throw new HttpError(400, 'Période invalide.')
  if (!storeConfigured() && process.env.VERCEL) return { unavailable: [] }
  const [cars, reservations] = await Promise.all([getFleet(), hvalues('rx:reservations')])
  return { unavailable: unavailableIds(cars, reservations, { startDate, startTime, endDate, endTime }) }
})
