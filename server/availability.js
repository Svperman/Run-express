// Disponibilités : un véhicule est pris si une réservation non annulée chevauche les dates demandées.
const at = (date, time) => new Date(`${date}T${time}:00`).getTime()

/** Nombre de réservations actives qui chevauchent la période, par véhicule. */
export function busyCounts(reservations, { startDate, startTime, endDate, endTime }, ignoreId) {
  const s = at(startDate, startTime)
  const e = at(endDate, endTime)
  const counts = {}
  for (const r of reservations) {
    if (r.status === 'cancelled' || r.id === ignoreId) continue
    if (at(r.startDate, r.startTime) < e && s < at(r.endDate, r.endTime)) counts[r.carId] = (counts[r.carId] || 0) + 1
  }
  return counts
}

/** Identifiants des véhicules complets sur la période. */
export function unavailableIds(cars, reservations, period) {
  const counts = busyCounts(reservations, period)
  return cars.filter((c) => (counts[c.id] || 0) >= (c.quantity || 1)).map((c) => c.id)
}
