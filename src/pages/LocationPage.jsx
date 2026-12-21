import { Photo, bgStyle } from '../img.jsx'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { CATEGORY_LABELS, LOCATIONS, SLIDES } from '../data.js'
import { useFleet } from '../fleet.jsx'
import { SearchForm, useSearch } from '../search.jsx'
import { usePageDescription, usePageTitle } from '../utils.js'
import { LocationCarsSkeleton } from '../components/Skeleton.jsx'
import { CarSpecsInline } from '../components/CarSpecs.jsx'
import NotFound from './NotFound.jsx'

export default function LocationPage() {
  const { slug } = useParams()
  const loc = LOCATIONS.find((l) => l.slug === slug)
  usePageTitle(loc?.title ?? 'Page introuvable')
  usePageDescription(loc?.description)
  const navigate = useNavigate()
  const { update } = useSearch()
  const { available, ready } = useFleet()

  // Le lieu de la page est proposé directement dans la recherche.
  useEffect(() => {
    if (loc) update({ city: loc.city })
  }, [loc?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!loc) return <NotFound />
  const others = LOCATIONS.filter((l) => l.slug !== loc.slug)

  return (
    <>
      <section className="page-hero location-hero bg-photo" style={bgStyle(SLIDES[0], 1200)}>
        <div className="page-hero-inner">
          <h1>{loc.title}</h1>
          <p>{loc.intro}</p>
        </div>
      </section>
      <main className="page location">
        <section className="panel location-search" aria-labelledby="loc-search-title">
          <h2 id="loc-search-title" className="h-small">
            Vos dates à {loc.short}
          </h2>
          <SearchForm variant="compact" idPrefix="loc-" onSearch={() => navigate('/vehicules')} submitLabel="Voir les véhicules disponibles" />
        </section>

        <section aria-labelledby="loc-why">
          <h2 id="loc-why">Pourquoi louer ici</h2>
          <ul className="location-points">
            {loc.points.map((p) => (
              <li key={p}>
                <Check size={18} strokeWidth={2} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="loc-cars">
          <h2 id="loc-cars">Nos véhicules</h2>
          {!ready && <LocationCarsSkeleton />}
          {ready && <ul className="location-cars">
            {available.map((car) => (
              <li key={car.id} className="squircle">
                <Photo src={car.image} widths={[384, 640, 828]} sizes="(max-width: 700px) 90vw, 360px" loading="lazy" />
                <div>
                  <h3>
                    <Link to={`/vehicules/${car.id}`}>{car.name}</Link>
                  </h3>
                  <p className="muted small">
                    {CATEGORY_LABELS[car.category]}, dès <strong>{car.price} € / jour</strong> TTC
                  </p>
                  <CarSpecsInline car={car} only={['seats', 'bags', 'gearbox', 'ac']} />
                </div>
              </li>
            ))}
          </ul>}
        </section>

        <nav className="location-others" aria-labelledby="loc-others">
          <h2 id="loc-others" className="h-small">
            Louer ailleurs à La Réunion
          </h2>
          <p>
            {others.map((l, i) => (
              <span key={l.slug}>
                {i > 0 && (i === others.length - 1 ? ' et ' : ', ')}
                <Link to={`/location-voiture/${l.slug}`}>{l.title.replace('Location de voiture ', '')}</Link>
              </span>
            ))}
            .
          </p>
          <p className="muted small">
            Une question ? Consultez la <Link to="/faq">FAQ</Link> ou <Link to="/contact">contactez-nous</Link>.
          </p>
        </nav>
      </main>
    </>
  )
}
