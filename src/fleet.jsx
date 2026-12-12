import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { CARS, withImage } from './data.js'
import { api } from './api.js'

const FleetContext = createContext(null)

// Flotte du site : affichée tout de suite avec les valeurs par défaut,
// puis remplacée par celle enregistrée dans l'administration (prix, disponibilités).
export function FleetProvider({ children }) {
  const [cars, setCars] = useState(CARS)
  const reload = useCallback(() => {
    api('fleet')
      .then((d) => Array.isArray(d.cars) && d.cars.length && setCars(d.cars.map(withImage)))
      .catch(() => {})
  }, [])
  useEffect(reload, [reload])
  const value = useMemo(() => ({ cars, available: cars.filter((c) => c.available !== false), reload }), [cars, reload])
  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>
}

export const useFleet = () => useContext(FleetContext)
