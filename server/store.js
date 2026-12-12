// Stockage : Upstash Redis (ajouté depuis Vercel > Storage), par son API REST.
// En local sans configuration : stockage en mémoire (perdu au redémarrage).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const IN_PRODUCTION = Boolean(process.env.VERCEL)

export class StoreNotConfigured extends Error {}

export const storeConfigured = () => Boolean(URL_ && TOKEN)

async function redis(...command) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) throw new Error(`Redis : ${data.error || res.status}`)
  return data.result
}

// --- Mémoire (développement local uniquement) ---
const mem = globalThis.__rxMemory || (globalThis.__rxMemory = { kv: new Map(), hashes: new Map(), expires: new Map() })
function memExpired(key) {
  const t = mem.expires.get(key)
  if (t && t < Date.now()) {
    mem.kv.delete(key)
    mem.expires.delete(key)
  }
}

function backend() {
  if (storeConfigured()) return 'redis'
  if (IN_PRODUCTION) throw new StoreNotConfigured('Stockage non configuré')
  return 'memory'
}

export async function getJSON(key) {
  if (backend() === 'redis') {
    const v = await redis('GET', key)
    return v ? JSON.parse(v) : null
  }
  return mem.kv.has(key) ? JSON.parse(mem.kv.get(key)) : null
}

export async function setJSON(key, value) {
  if (backend() === 'redis') return redis('SET', key, JSON.stringify(value))
  mem.kv.set(key, JSON.stringify(value))
}

export async function hset(key, field, value) {
  if (backend() === 'redis') return redis('HSET', key, field, JSON.stringify(value))
  if (!mem.hashes.has(key)) mem.hashes.set(key, new Map())
  mem.hashes.get(key).set(field, JSON.stringify(value))
}

export async function hget(key, field) {
  if (backend() === 'redis') {
    const v = await redis('HGET', key, field)
    return v ? JSON.parse(v) : null
  }
  const v = mem.hashes.get(key)?.get(field)
  return v ? JSON.parse(v) : null
}

export async function hdel(key, field) {
  if (backend() === 'redis') return redis('HDEL', key, field)
  mem.hashes.get(key)?.delete(field)
}

export async function hvalues(key) {
  if (backend() === 'redis') {
    const list = (await redis('HVALS', key)) || []
    return list.map((v) => JSON.parse(v))
  }
  return [...(mem.hashes.get(key)?.values() || [])].map((v) => JSON.parse(v))
}

/** Compteur avec expiration (limite de tentatives). Renvoie la valeur après incrément. */
export async function hit(key, seconds) {
  if (backend() === 'redis') {
    const n = await redis('INCR', key)
    if (n === 1) await redis('EXPIRE', key, seconds)
    return n
  }
  memExpired(key)
  const n = (Number(mem.kv.get(key)) || 0) + 1
  mem.kv.set(key, String(n))
  if (n === 1) mem.expires.set(key, Date.now() + seconds * 1000)
  return n
}

export async function clearHits(key) {
  if (backend() === 'redis') return redis('DEL', key)
  mem.kv.delete(key)
  mem.expires.delete(key)
}
