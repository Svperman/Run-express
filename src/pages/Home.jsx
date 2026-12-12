import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CARS, CATEGORY_LABELS, SLIDES } from '../data.js'
import { usePageTitle } from '../utils.js'
import { SearchForm, useSearch } from '../search.jsx'

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { search } = useSearch()
  const draftCar = CARS.find((c) => c.id === search.vehicleId)

  // Carrousel de fond
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 7000)
    return () => clearInterval(id)
  }, [paused, slide])
  const goTo = (i) => setSlide((i + SLIDES.length) % SLIDES.length)
  const minPrice = Math.min(...CARS.map((c) => c.price))

  return (
    <>
      {/* ---------- Hero plein écran ---------- */}
      <section className="hero hero--full" aria-label="Rechercher une voiture de location">
        {SLIDES.map((src, i) => (
          <div key={src} className={`hero-slide ${i === slide ? 'active' : ''}`} style={{ backgroundImage: `url("${src}")` }} aria-hidden="true" />
        ))}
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
        <div className="hero-controls" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <button className="carousel-button" type="button" aria-label="Paysage précédent" onClick={() => goTo(slide - 1)}>
            ‹
          </button>
          <a className="scroll-cue" href="#pourquoi">
            Découvrir <span aria-hidden="true">↓</span>
          </a>
          <button className="carousel-button" type="button" aria-label="Paysage suivant" onClick={() => goTo(slide + 1)}>
            ›
          </button>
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
