// Appels au serveur (dossier api/). Renvoie les données, ou lève une erreur au message lisible.
export async function api(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw Object.assign(new Error('Connexion impossible : vérifiez votre accès à Internet, puis réessayez.'), { status: 0 })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Erreur inattendue. Réessayez dans un instant.'), { status: res.status, ...data })
  return data
}
