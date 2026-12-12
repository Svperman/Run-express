import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError, clientIp } from './http.js'
import { clearHits, hit } from './store.js'

const COOKIE = 'rx_admin'
const SESSION_HOURS = 12
const MAX_ATTEMPTS = 5
const LOCK_SECONDS = 15 * 60

const password = () => process.env.ADMIN_PASSWORD || ''
// Clé de signature dérivée du mot de passe : le changer déconnecte tout le monde.
const secret = () => createHash('sha256').update(`rx-session:${process.env.SESSION_SECRET || ''}:${password()}`).digest()

const sign = (payload) => createHmac('sha256', secret()).update(payload).digest('base64url')

function safeEqual(a, b) {
  const ha = createHash('sha256').update(String(a)).digest()
  const hb = createHash('sha256').update(String(b)).digest()
  return timingSafeEqual(ha, hb)
}

const isSecure = (req) => Boolean(process.env.VERCEL) || req.headers['x-forwarded-proto'] === 'https'

function cookieHeader(req, value, maxAge) {
  return `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isSecure(req) ? '; Secure' : ''}`
}

export const adminConfigured = () => password().length >= 10

export async function login(req, res, attempt) {
  if (!adminConfigured())
    throw new HttpError(503, 'Le mot de passe administrateur n’est pas encore défini.', { code: 'password_not_configured' })
  const key = `rx:rl:login:${clientIp(req)}`
  const n = await hit(key, LOCK_SECONDS)
  if (n > MAX_ATTEMPTS) throw new HttpError(429, 'Trop de tentatives. Réessayez dans 15 minutes.')
  if (!safeEqual(attempt || '', password())) {
    const left = MAX_ATTEMPTS - n
    throw new HttpError(401, left > 0
      ? `Mot de passe incorrect. Encore ${left} essai${left > 1 ? 's' : ''} avant un blocage de 15 minutes.`
      : 'Mot de passe incorrect. Accès bloqué pendant 15 minutes.')
  }
  await clearHits(key)
  const expires = Date.now() + SESSION_HOURS * 3600_000
  const payload = String(expires)
  res.setHeader('Set-Cookie', cookieHeader(req, `${payload}.${sign(payload)}`, SESSION_HOURS * 3600))
}

export function logout(req, res) {
  res.setHeader('Set-Cookie', cookieHeader(req, '', 0))
}

export function isAdmin(req) {
  if (!adminConfigured()) return false
  const raw = String(req.headers.cookie || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
  if (!raw) return false
  const [payload, sig] = raw.slice(COOKIE.length + 1).split('.')
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false
  return Number(payload) > Date.now()
}

export function requireAdmin(req) {
  if (!isAdmin(req)) throw new HttpError(401, 'Session expirée : reconnectez-vous.', { code: 'unauthorized' })
}
