import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useSearch } from './search.jsx'
import { CARS, withImage } from './data.js'
import { api } from './api.js'

const FleetContext = createContext(null)

// Flotte du site : celle enregistrée dans l'administration (prix, disponibilités).
// « ready » passe à vrai quand elle est arrivée ; avant, les pages affichent un squelette plutôt qu'un prix
// qui pourrait changer. Si le serveur échoue ou tarde, la flotte par défaut (data.js) prend le relais.
const MAX_WAIT = 5000

export function FleetProvider({ children }) {
  const [cars, setCars] = useState(CARS)
  const [ready, setReady] = useState(false)
  const reload = useCallback(() => {
    api('fleet')
      .then((d) => Array.isArray(d.cars) && d.cars.length && setCars(d.cars.map(withImage)))
      .catch(() => {})
      .finally(() => setReady(true))
  }, [])
  useEffect(() => {
    reload()
    const timer = setTimeout(() => setReady(true), MAX_WAIT)
    return () => clearTimeout(timer)
  }, [reload])
  const value = useMemo(() => ({ cars, available: cars.filter((c) => c.available !== false), ready, reload }), [cars, ready, reload])
  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>
}

export const useFleet = () => useContext(FleetContext)

const NONE = new Set()

/**
 * Disponibilités aux dates de la recherche en cours.
 * - taken : véhicules déjà loués (Set d'identifiants)
 * - status : 'idle' (recherche incomplète), 'loading', 'ready' ou 'error'
 * - retry : relance la vérification après une erreur
 */
export function useUnavailable() {
  const { search, isValid } = useSearch()
  const [result, setResult] = useState({ key: '', taken: NONE, status: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const { startDate, startTime, endDate, endTime } = search
  const key = isValid ? `${new URLSearchParams({ startDate, startTime, endDate, endTime })}` : ''

  useEffect(() => {
    if (!key) return
    let alive = true
    setResult({ key, taken: NONE, status: 'loading' })
    api(`availability?${key}`)
      .then((d) => alive && setResult({ key, taken: new Set(d.unavailable || []), status: 'ready' }))
      .catch(() => alive && setResult({ key, taken: NONE, status: 'error' }))
    return () => {
      alive = false
    }
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  // Une réponse obtenue pour d'autres dates n'est jamais affichée.
  if (!key) return { taken: NONE, status: 'idle', retry }
  if (result.key !== key) return { taken: NONE, status: 'loading', retry }
  return { taken: result.taken, status: result.status, retry }
}
