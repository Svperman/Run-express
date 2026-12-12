import { randomBytes } from 'node:crypto'
import { HttpError, clientIp, readBody, route } from '../server/http.js'
import { hit, hset } from '../server/store.js'
import { notifyOwnerMessage } from '../server/email.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SUBJECTS = ['Question sur une réservation', 'Modifier ou annuler une réservation', 'Demande de devis', 'Autre']
const text = (v, max) => String(v ?? '').trim().slice(0, max)

// Message envoyé depuis la page Contact.
export default route(['POST'], async (req) => {
  if ((await hit(`rx:rl:msg:${clientIp(req)}`, 3600)) > 10)
    throw new HttpError(429, 'Trop de messages depuis cet appareil. Réessayez dans une heure ou appelez-nous.')
  const b = await readBody(req)
  const m = { name: text(b.name, 100), email: text(b.email, 120), subject: text(b.subject, 60), message: text(b.message, 3000) }
  if (!m.name) throw new HttpError(400, 'Indiquez votre nom.')
  if (!EMAIL_RE.test(m.email)) throw new HttpError(400, 'Adresse e-mail invalide.')
  if (!SUBJECTS.includes(m.subject)) throw new HttpError(400, 'Choisissez un sujet.')
  if (m.message.length < 10) throw new HttpError(400, 'Votre message est trop court.')
  const id = `M-${randomBytes(5).toString('hex')}`
  const message = { id, createdAt: new Date().toISOString(), read: false, ...m }
  await hset('rx:messages', id, message)
  await notifyOwnerMessage(message)
  return { ok: true }
})
