import { randomBytes } from 'node:crypto'
import { HttpError, clientIp, readBody, route } from '../server/http.js'
import { getFleet } from '../server/fleet.js'
import { rentalDays } from '../server/rental.js'
import { hit, hset, hvalues } from '../server/store.js'
import { busyCounts } from '../server/availability.js'
import { emailClientReceived, notifyOwnerReservation } from '../server/email.js'
import { CITIES, DEMO, OPTIONS, optionPrice } from '../src/data.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const text = (v, max) => String(v ?? '').trim().slice(0, max)
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-']/g, ' ').toLowerCase().trim()

// Demande de réservation envoyée par un client. Le prix est recalculé ici, jamais repris du navigateur.
export default route(['POST'], async (req) => {
  if ((await hit(`rx:rl:resa:${clientIp(req)}`, 3600)) > 20)
    throw new HttpError(429, 'Trop de demandes depuis cet appareil. Réessayez dans une heure.')
  const b = await readBody(req)
  const car = (await getFleet()).find((c) => c.id === b.carId)
  if (!car) throw new HttpError(400, 'Ce véhicule n’existe plus. Choisissez-en un autre.')
  if (car.available === false) throw new HttpError(409, 'Ce véhicule vient d’être retiré de la location. Choisissez-en un autre.')
  const days = rentalDays(b.startDate, b.startTime, b.endDate, b.endTime)
  if (!days) throw new HttpError(400, 'Dates ou heures invalides : vérifiez votre location.')
  const today = new Date().toISOString().slice(0, 10)
  if (b.startDate < today) throw new HttpError(400, 'La date de départ est passée : choisissez une nouvelle date.')
  const r = {
    lastName: text(b.lastName, 80),
    firstName: text(b.firstName, 80),
    email: text(b.email, 120),
    phone: text(b.phone, 30),
    city: text(b.city, 80),
  }
  if (!r.lastName || !r.firstName) throw new HttpError(400, 'Indiquez votre nom et votre prénom.')
  if (!EMAIL_RE.test(r.email)) throw new HttpError(400, 'Adresse e-mail invalide.')
  if (!r.city) throw new HttpError(400, 'Indiquez le lieu de prise en charge.')
  const city = CITIES.find((c) => norm(c) === norm(r.city))
  if (!city) throw new HttpError(400, 'Choisissez un lieu de prise en charge à La Réunion dans la liste.')
  r.city = city
  if (b.terms !== true) throw new HttpError(400, 'Acceptez les conditions générales de location.')

  const options = OPTIONS.filter((o) => Array.isArray(b.options) && b.options.includes(o.id)).map((o) => ({
    id: o.id,
    label: o.label,
    price: optionPrice(o, days),
  }))
  const deliveryAddress = options.some((o) => o.id === 'delivery') ? text(b.deliveryAddress, 200) : ''
  if (options.some((o) => o.id === 'delivery') && deliveryAddress.length < 8)
    throw new HttpError(400, 'Indiquez l’adresse de livraison.')
  const period = { startDate: b.startDate, startTime: b.startTime, endDate: b.endDate, endTime: b.endTime }
  const busy = busyCounts(await hvalues('rx:reservations'), period)
  if ((busy[car.id] || 0) >= (car.quantity || 1))
    throw new HttpError(409, 'Ce véhicule est déjà loué sur ces dates. Choisissez d’autres dates ou un autre véhicule.', { code: 'unavailable' })
  const rentalPrice = car.price * days
  const optionsPrice = options.reduce((s, o) => s + o.price, 0)

  const id = `${DEMO ? 'DEMO' : 'RX'}-${randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}`
  // Site de démonstration : tout est vérifié et calculé, mais rien n'est enregistré ni envoyé.
  if (DEMO) return { reference: id, total: rentalPrice + optionsPrice, days, demo: true }
  const reservation = {
    id,
    createdAt: new Date().toISOString(),
    status: 'pending',
    ...r,
    carId: car.id,
    carName: car.name,
    price: car.price,
    days,
    rentalPrice,
    options,
    deliveryAddress,
    total: rentalPrice + optionsPrice,
    startDate: b.startDate,
    startTime: b.startTime,
    endDate: b.endDate,
    endTime: b.endTime,
    payment: 'agency',
    termsVersion: text(b.termsVersion, 20) || 'inconnue',
    termsAcceptedAt: new Date().toISOString(),
  }
  await hset('rx:reservations', id, reservation)
  const [, emailSent] = await Promise.all([notifyOwnerReservation(reservation), emailClientReceived(reservation)])
  return { reference: id, total: reservation.total, days, emailSent }
})
