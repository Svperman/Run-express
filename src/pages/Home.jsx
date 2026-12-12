import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CARS, CATEGORY_LABELS, HERO_SLIDES, SLIDES } from '../data.js'
import { usePageTitle } from '../utils.js'
import { SearchForm, useSearch } from '../search.jsx'

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { search } = useSearch()
  const draftCar = CARS.find((c) => c.id === search.vehicleId)

  // Carrousel de fond : fondu + zoom lent, légende du lieu, barres de progression, pause
  const DURATION = 7000
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(reduceMotion)
  useEffect(() => {
    if (paused) return
    const id = setTimeout(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), DURATION)
    return () => clearTimeout(id)
  }, [paused, slide])
  const goTo = (i) => setSlide((i + HERO_SLIDES.length) % HERO_SLIDES.length)
  const minPrice = Math.min(...CARS.map((c) => c.price))

  return (
    <>
      {/* ---------- Hero plein écran ---------- */}
      <section className="hero hero--full" aria-label="Rechercher une voiture de location">
        <div className="hero-slides" aria-hidden="true">
          {HERO_SLIDES.map((sl, i) => (
            <div key={sl.src} className={`hero-slide ${i === slide ? 'active' : ''}`}>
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
        <div className="hero-bar">
          <p className="hero-caption" aria-live="polite">
            <span aria-hidden="true">📍</span> <strong>{HERO_SLIDES[slide].place}</strong>
            <span> · {HERO_SLIDES[slide].area}</span>
          </p>
          <div className="hero-tabs" role="group" aria-label="Choisir un paysage">
            {HERO_SLIDES.map((sl, i) => (
              <button
                key={sl.place}
                type="button"
                className={`hero-tab ${i === slide ? 'active' : ''} ${paused ? 'paused' : ''}`}
                aria-label={`Afficher : ${sl.place}`}
                aria-current={i === slide}
                onClick={() => goTo(i)}
                style={{ '--duration': `${DURATION}ms` }}
              >
                <span className="hero-tab-track">
                  <span className="hero-tab-fill" key={i === slide ? `on-${slide}` : 'off'} />
                </span>
                <span className="hero-tab-label">{sl.place}</span>
              </button>
            ))}
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="carousel-button"
              aria-label={paused ? 'Reprendre le défilement des photos' : 'Mettre en pause le défilement des photos'}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? '▶' : '❚❚'}
            </button>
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
