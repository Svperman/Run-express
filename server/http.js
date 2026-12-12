import { StoreNotConfigured } from './store.js'

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

export function send(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(data))
}

const MAX_BODY = 50_000

export async function readBody(req) {
  if (req.body !== undefined && req.body !== null && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return parse(req.body)
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > MAX_BODY) throw new HttpError(413, 'Requête trop volumineuse.')
  }
  return parse(raw)
}

function parse(raw) {
  if (!raw) return {}
  if (raw.length > MAX_BODY) throw new HttpError(413, 'Requête trop volumineuse.')
  try {
    const v = JSON.parse(raw)
    return v && typeof v === 'object' ? v : {}
  } catch {
    throw new HttpError(400, 'Données illisibles.')
  }
}

export const clientIp = (req) =>
  String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'inconnu').split(',')[0].trim()

/** Enveloppe un gestionnaire : méthodes autorisées, erreurs en JSON. */
export function route(methods, fn) {
  return async (req, res) => {
    try {
      if (!req.query) req.query = Object.fromEntries(new URL(req.url, 'http://x').searchParams)
      if (!methods.includes(req.method)) {
        res.setHeader('Allow', methods.join(', '))
        throw new HttpError(405, 'Méthode non autorisée.')
      }
      if (req.method !== 'GET' && !String(req.headers['content-type'] || '').includes('application/json'))
        throw new HttpError(415, 'Envoyez les données en JSON.')
      const out = await fn(req, res)
      if (!res.writableEnded) send(res, 200, out ?? { ok: true })
    } catch (err) {
      if (err instanceof StoreNotConfigured)
        return send(res, 503, { error: 'Le stockage des données n’est pas encore configuré.', code: 'store_not_configured' })
      if (err instanceof HttpError) return send(res, err.status, { error: err.message, ...err.extra })
      console.error(err)
      send(res, 500, { error: 'Erreur du serveur. Réessayez dans un instant.' })
    }
  }
}
