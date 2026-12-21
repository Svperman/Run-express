import { Photo, bgStyle } from '../img.jsx'
import { Link, useNavigate } from 'react-router-dom'
import { CATEGORY_LABELS, HERO_SLIDES, SLIDES } from '../data.js'
import { useFleet } from '../fleet.jsx'
import { usePageTitle } from '../utils.js'
import { SearchForm, useSearch } from '../search.jsx'
import { MiniCarsSkeleton } from '../components/Skeleton.jsx'
import { CarSpecsInline } from '../components/CarSpecs.jsx'
import GoogleReviews from '../components/GoogleReviews.jsx'

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { search } = useSearch()
  const { cars: allCars, available: CARS, ready } = useFleet()
  const draftCar = allCars.find((c) => c.id === search.vehicleId)

  // Carrousel de fond : fondu automatique en CSS (@keyframes), aucun JavaScript.
  const minPrice = CARS.length ? Math.min(...CARS.map((c) => c.price)) : 0

  return (
    <>
      {/* ---------- Hero plein écran ---------- */}
      <section className="hero hero--full" aria-label="Rechercher une voiture de location">
        <div className="hero-slides" aria-hidden="true" style={{ '--n': HERO_SLIDES.length }}>
          {HERO_SLIDES.map((sl, i) => (
            <div key={sl.src} className="hero-slide" style={{ '--i': i }}>
              {i === 0 ? (
                <Photo className="hero-slide-img" src={sl.src} sizes="100vw" fetchPriority="high" />
              ) : (
                <Photo className="hero-slide-img" src={sl.src} sizes="100vw" fetchPriority="low" loading="lazy" />
              )}
            </div>
          ))}
        </div>
        <div className="hero-inner">
          <div className="hero-content">
            <h1>Location de voitures à La Réunion</h1>
            <p className="hero-lead">
              Citadines, SUV et berlines à récupérer à l’aéroport Roland-Garros, à Pierrefonds ou en ville. Le prix TTC
              s’affiche avant de réserver.
            </p>
            <SearchForm variant="hero" onSearch={() => navigate('/vehicules')} />
            {draftCar && (
              <p className="hero-resume">
                Réservation en cours : {draftCar.name}.{' '}
                <Link to="/reservation">Reprendre ma réservation</Link>
              </p>
            )}
          </div>
        </div>
        <div className="hero-bar" style={{ '--n': HERO_SLIDES.length }}>
          <p className="hero-caption" aria-hidden="true">
            {HERO_SLIDES.map((sl, i) => (
              <span key={sl.place} className="hero-cap" style={{ '--i': i }}>
                <strong>{sl.place}</strong>
                <span className="hero-cap-area">, {sl.area}</span>
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* ---------- Bento ---------- */}
      <main className="home-main">
        <section id="pourquoi" aria-labelledby="bento-title">
          <div className="section-head">
            <h2 id="bento-title">Pourquoi louer chez Run Express</h2>
            <p className="muted">
              Pour la caution, les documents ou l’annulation, consultez la <Link to="/faq">foire aux questions</Link>.
            </p>
          </div>

          <div className="bento">
            <Link to="/vehicules" className="bento-cell bento-hero bg-photo" style={bgStyle(SLIDES[1], 828)}>
              <h3>Une voiture adaptée à votre itinéraire</h3>
              <p>Plages de l’Ouest, cirques ou Piton de la Fournaise : comparez nos véhicules et leurs prix pour vos dates.</p>
              <span className="bento-link">Voir les véhicules</span>
            </Link>

            <div className="bento-cell bento-price">
              <h3>Prix TTC à la journée</h3>
              <p className="bento-big">
                {ready ? <>dès {minPrice} €<small> / jour</small></> : <span className="skeleton skeleton-price" aria-hidden="true" />}
              </p>
              <p className="muted">Dépôt de garantie, franchise et options sont détaillés sur chaque fiche.</p>
            </div>

            <div className="bento-cell bento-airport">
              <h3>Remise des clés à l’aéroport</h3>
              <p className="muted">À Roland-Garros et à Pierrefonds, ou en ville à Saint-Denis, Saint-Pierre et dans l’Ouest.</p>
            </div>

            <div className="bento-cell bento-fleet">
              <h3>Nos véhicules</h3>
              {!ready && <MiniCarsSkeleton />}
              {ready && <ul>
                {CARS.map((car) => (
                  <li key={car.id}>
                    <Link to={`/vehicules/${car.id}`}>
                      <Photo src={car.image} widths={[384]} sizes="76px" loading="lazy" />
                      <span>
                        <strong>{car.name}</strong>
                        <small>
                          {CATEGORY_LABELS[car.category]}, {car.price} € par jour
                        </small>
                        <CarSpecsInline car={car} only={['seats', 'bags', 'gearbox', 'ac']} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>}
            </div>
          </div>
        </section>
        <GoogleReviews />
      </main>
    </>
  )
}
