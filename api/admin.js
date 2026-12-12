import { HttpError, readBody, route } from '../server/http.js'
import { adminConfigured, isAdmin, login, logout, requireAdmin } from '../server/auth.js'
import { cleanFleet, getFleet, saveFleet } from '../server/fleet.js'
import { hdel, hget, hset, hvalues, storeConfigured } from '../server/store.js'
import { purgeExpired } from '../server/retention.js'
import { clientEmailsEnabled, emailClientStatus, ownerEmailsEnabled } from '../server/email.js'

const STATUSES = ['pending', 'confirmed', 'cancelled']
const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : -1)

// Administration : /api/admin?action=…
export default route(['GET', 'POST'], async (req, res) => {
  const action = req.query.action

  if (action === 'session' && req.method === 'GET') {
    return {
      admin: isAdmin(req),
      passwordConfigured: adminConfigured(),
      storeConfigured: storeConfigured() || !process.env.VERCEL,
      ownerEmails: ownerEmailsEnabled(),
      clientEmails: clientEmailsEnabled(),
    }
  }
  if (action === 'login' && req.method === 'POST') {
    const { password } = await readBody(req)
    await login(req, res, password)
    return { ok: true }
  }
  if (action === 'logout' && req.method === 'POST') {
    logout(req, res)
    return { ok: true }
  }

  requireAdmin(req)

  if (action === 'data' && req.method === 'GET') {
    const [all, allMessages, cars] = await Promise.all([hvalues('rx:reservations'), hvalues('rx:messages'), getFleet()])
    // Durées de conservation (politique de confidentialité) appliquées à chaque ouverture de l'administration.
    const { reservations, messages } = await purgeExpired(all, allMessages)
    return {
      reservations: reservations.sort(byNewest),
      messages: messages.sort(byNewest),
      cars,
      email: { owner: ownerEmailsEnabled(), client: clientEmailsEnabled() },
    }
  }
  if (req.method !== 'POST') throw new HttpError(405, 'Méthode non autorisée.')
  const b = await readBody(req)

  if (action === 'reservation-status') {
    if (!STATUSES.includes(b.status)) throw new HttpError(400, 'Statut inconnu.')
    const r = await hget('rx:reservations', String(b.id))
    if (!r) throw new HttpError(404, 'Réservation introuvable.')
    const updated = { ...r, status: b.status, updatedAt: new Date().toISOString() }
    await hset('rx:reservations', r.id, updated)
    const emailSent = b.notify === false ? false : await emailClientStatus(updated)
    return { reservation: updated, emailSent, clientEmails: clientEmailsEnabled() }
  }
  if (action === 'reservation-notify') {
    const r = await hget('rx:reservations', String(b.id))
    if (!r) throw new HttpError(404, 'Réservation introuvable.')
    return { emailSent: await emailClientStatus(r) }
  }
  if (action === 'message-read') {
    const m = await hget('rx:messages', String(b.id))
    if (!m) throw new HttpError(404, 'Message introuvable.')
    const updated = { ...m, read: Boolean(b.read) }
    await hset('rx:messages', m.id, updated)
    return { message: updated }
  }
  if (action === 'message-delete') {
    await hdel('rx:messages', String(b.id))
    return { ok: true }
  }
  if (action === 'message-restore') {
    const m = b.message
    if (!m || typeof m.id !== 'string' || !m.id.startsWith('M-')) throw new HttpError(400, 'Message invalide.')
    await hset('rx:messages', m.id, m)
    return { ok: true }
  }
  if (action === 'fleet') {
    const cars = cleanFleet(b.cars)
    if (!cars.length) throw new HttpError(400, 'Gardez au moins un véhicule.')
    await saveFleet(cars)
    return { cars }
  }
  throw new HttpError(404, 'Action inconnue.')
})
