import { Link, useNavigate } from 'react-router-dom'
import { CATEGORY_LABELS, HERO_SLIDES, SLIDES } from '../data.js'
import { useFleet } from '../fleet.jsx'
import { usePageTitle } from '../utils.js'
import { SearchForm, useSearch } from '../search.jsx'
import { CarSpecsInline } from '../components/CarSpecs.jsx'
import GoogleReviews from '../components/GoogleReviews.jsx'

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { search } = useSearch()
  const { cars: allCars, available: CARS } = useFleet()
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
              <div className="hero-slide-img" style={{ backgroundImage: `url("${sl.src}")` }} />
            </div>
          ))}
        </div>
        <div className="hero-inner">
          <div className="hero-content">
            <p className="eyebrow">Location de voitures · La Réunion</p>
            <h1>La route vous attend.</h1>
            <p className="hero-lead">Une voiture fiable, réservée en trois minutes. Partez où vous voulez, quand vous voulez.</p>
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
                <span aria-hidden="true">📍</span> <strong>{sl.place}</strong>
                <span className="hero-cap-area"> · {sl.area}</span>
              </span>
            ))}
          </p>
          <div className="hero-actions">
            <a className="scroll-cue" href="#pourquoi">
              Découvrir <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Bento ---------- */}
      <main className="home-main">
        <section id="pourquoi" aria-labelledby="bento-title">
          <div className="section-head">
            <h2 id="bento-title">Pourquoi Run Express ?</h2>
            <p className="muted">Tout ce qu’il faut pour explorer l’île, sans mauvaise surprise.</p>
          </div>

          <div className="bento">
            <Link to="/vehicules" className="bento-cell bento-hero" style={{ backgroundImage: `url("${SLIDES[1]}")` }}>
              <span className="bento-kicker">Du lagon au volcan</span>
              <h3>Toute l’île à portée de volant</h3>
              <p>Plages de l’Ouest, cirques, Piton de la Fournaise : choisissez la voiture adaptée à votre itinéraire.</p>
              <span className="bento-link">Voir les véhicules →</span>
            </Link>

            <div className="bento-cell bento-price">
              <span className="bento-kicker">Prix clairs</span>
              <p className="bento-big">
                dès {minPrice} €<small> / jour</small>
              </p>
              <p className="muted">Kilométrage illimité, sans frais cachés.</p>
            </div>

            <div className="bento-cell bento-airport">
              <span className="bento-kicker">Aéroports</span>
              <h3>Récupérez vos clés à l’arrivée</h3>
              <p className="muted">Roland-Garros et Pierrefonds.</p>
            </div>

            <div className="bento-cell bento-fleet">
              <span className="bento-kicker">Notre flotte</span>
              <ul>
                {CARS.map((car) => (
                  <li key={car.id}>
                    <Link to={`/vehicules/${car.id}`}>
                      <img src={car.image} alt="" loading="lazy" />
                      <span>
                        <strong>{car.name}</strong>
                        <small>
                          {CATEGORY_LABELS[car.category]} · {car.price} € / jour
                        </small>
                        <CarSpecsInline car={car} only={['seats', 'bags', 'gearbox', 'ac']} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bento-cell bento-steps">
              <span className="bento-kicker">Réserver en 3 étapes</span>
              <ol>
                <li>
                  <strong>Recherchez</strong> un lieu et vos dates
                </li>
                <li>
                  <strong>Choisissez</strong> votre véhicule
                </li>
                <li>
                  <strong>Confirmez</strong> et payez à la prise en charge
                </li>
              </ol>
            </div>

            <Link to="/faq" className="bento-cell bento-faq">
              <span className="bento-kicker">Une question ?</span>
              <h3>Caution, documents, annulation…</h3>
              <span className="bento-link">Lire la FAQ →</span>
            </Link>
          </div>
        </section>
        <GoogleReviews />
      </main>
    </>
  )
}
