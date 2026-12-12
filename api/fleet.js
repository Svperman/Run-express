import { route } from '../server/http.js'
import { getFleet } from '../server/fleet.js'
import { storeConfigured } from '../server/store.js'
import { DEFAULT_CARS } from '../src/data.js'

// Flotte publique (prix et disponibilités modifiés depuis l'administration).
export default route(['GET'], async () => {
  if (!storeConfigured() && process.env.VERCEL) return { cars: DEFAULT_CARS, source: 'default' }
  return { cars: await getFleet() }
})
