import { Link, useNavigate } from 'react-router-dom'
import { CARS, CATEGORY_LABELS, HERO_SLIDES, SLIDES } from '../data.js'
import { usePageTitle } from '../utils.js'
import { SearchForm, useSearch } from '../search.jsx'

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { search } = useSearch()
  const draftCar = CARS.find((c) => c.id === search.vehicleId)

  // Carrousel de fond : 100 % HTML + CSS (boutons radio, :has(), @keyframes), aucun JavaScript.
  const minPrice = Math.min(...CARS.map((c) => c.price))

  return (
    <>
      {/* ---------- Hero plein écran ---------- */}
      <section className="hero hero--full" aria-label="Rechercher une voiture de location">
        {/* État du carrousel : « auto » (défilement), ou une photo choisie, + case pause */}
        <input className="hc-input" type="radio" name="hero-slide" id="hs-auto" defaultChecked aria-label="Défilement automatique des photos" />
        {HERO_SLIDES.map((sl, i) => (
          <input key={sl.place} className="hc-input" type="radio" name="hero-slide" id={`hs-${i}`} aria-label={`Afficher : ${sl.place}`} />
        ))}
        <input className="hc-input" type="checkbox" id="hs-pause" aria-label="Mettre en pause le défilement des photos" />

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
          <div className="hero-tabs">
            {HERO_SLIDES.map((sl, i) => (
              <label key={sl.place} htmlFor={`hs-${i}`} className="hero-tab" style={{ '--i': i }}>
                <span className="hero-tab-track">
                  <span className="hero-tab-fill" />
                </span>
                <span className="hero-tab-label">{sl.place}</span>
              </label>
            ))}
          </div>
          <div className="hero-actions">
            <label htmlFor="hs-pause" className="carousel-button hc-pause" title="Mettre en pause">
              <span aria-hidden="true">❚❚</span>
            </label>
            <label htmlFor="hs-pause" className="carousel-button hc-play" title="Reprendre">
              <span aria-hidden="true">▶</span>
            </label>
            <label htmlFor="hs-auto" className="carousel-button hc-resume" title="Reprendre le défilement">
              <span aria-hidden="true">↻</span>
            </label>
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
      </main>
    </>
  )
}
