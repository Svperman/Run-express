import { useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Presentation from './pages/Presentation.jsx'
import Faq from './pages/Faq.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import Vehicles from './pages/Vehicles.jsx'
import VehicleDetail from './pages/VehicleDetail.jsx'
import Reservation from './pages/Reservation.jsx'
import { SearchProvider } from './search.jsx'
import { FleetProvider, useFleet } from './fleet.jsx'
import Admin from './pages/Admin.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import LocationPage from './pages/LocationPage.jsx'
import { Analytics } from '@vercel/analytics/react'
import { Accessibilite, ConditionsGenerales, Confidentialite, Cookies, MentionsLegales } from './pages/Legal.jsx'

// Garde la position : retour arrière / rechargement = même endroit qu'avant ;
// nouvelle page = en haut (sauf lien vers une ancre, géré par la page).
function ScrollManager() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const { ready } = useFleet()
  const pending = useRef(null)

  // Au rechargement, le squelette peut être plus court que la page : on revient à la bonne hauteur
  // une fois le contenu arrivé, sauf si la personne a déjà fait défiler.
  useEffect(() => {
    const cancel = () => (pending.current = null)
    const events = ['wheel', 'touchmove', 'keydown', 'mousedown']
    events.forEach((n) => window.addEventListener(n, cancel, { passive: true }))
    return () => events.forEach((n) => window.removeEventListener(n, cancel))
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  useLayoutEffect(() => {
    const key = `runexpress:scroll:${location.pathname}`
    if (navigationType === 'POP') {
      const y = Number(sessionStorage.getItem(key)) || 0
      pending.current = ready ? null : y
      window.scrollTo(0, y)
    } else if (!location.hash) {
      pending.current = null
      window.scrollTo(0, 0)
    }
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => sessionStorage.setItem(key, String(window.scrollY)))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (!ready || pending.current === null) return
    window.scrollTo(0, pending.current)
    pending.current = null
  }, [ready])

  return null
}

export default function App() {
  const { pathname } = useLocation()
  // L'administration a sa propre mise en page, sans l'en-tête ni le pied de page du site.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <Admin />
  return (
    <FleetProvider>
    <SearchProvider>
      <ScrollManager />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/vehicules" element={<Vehicles />} />
        <Route path="/vehicules/:id" element={<VehicleDetail />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/presentation" element={<Presentation />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/location-voiture/:slug" element={<LocationPage />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/conditions-generales" element={<ConditionsGenerales />} />
        <Route path="/confidentialite" element={<Confidentialite />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/accessibilite" element={<Accessibilite />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <WhatsAppButton />
      {/* Statistiques de visite sans cookie (Vercel Web Analytics), jamais sur l'administration. */}
      <Analytics />
    </SearchProvider>
    </FleetProvider>
  )
}
