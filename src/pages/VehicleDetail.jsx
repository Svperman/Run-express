import { Photo } from '../img.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CATEGORY_LABELS, GEARBOX_LABELS } from '../data.js'
import AvailabilityStatus from '../components/AvailabilityStatus.jsx'
import { VehicleDetailSkeleton } from '../components/Skeleton.jsx'
import VehicleFaq from '../components/VehicleFaq.jsx'
import PriceDetails from '../components/PriceDetails.jsx'
import { useFleet, useUnavailable } from '../fleet.jsx'
import { CarSpecsGrid } from '../components/CarSpecs.jsx'
import { usePageDescription, usePageTitle } from '../utils.js'
import { SearchForm, SearchSummary, useSearch } from '../search.jsx'
import NotFound from './NotFound.jsx'

/** Squelette tant que la flotte n'est pas arrivée : ni ancien prix, ni « véhicule introuvable » à tort. */
export default function VehicleDetail() {
  const { ready } = useFleet()
  return ready ? <VehiclePage /> : <VehicleDetailSkeleton />
}

function VehiclePage() {
  const { id } = useParams()
  const { cars, available } = useFleet()
  const { taken, status, retry } = useUnavailable()
  const car = cars.find((c) => c.id === id)
  usePageTitle(car?.name ?? 'Véhicule introuvable')
  usePageDescription(car ? `Louez la ${car.name} à La Réunion dès ${car.price} € par jour TTC. ${car.description}` : undefined)
  const navigate = useNavigate()
  const { isValid, days, update, errors } = useSearch()
  const [editing, setEditing] = useState(false)
  const [tried, setTried] = useState(false)

  // Barre « Réserver » sur mobile : visible tant que le vrai bouton est plus bas dans la page.
  const boxRef = useRef(null)
  const ctaRef = useRef(null)
  const [showBar, setShowBar] = useState(false)
  const bookable = Boolean(car) && car.available !== false
  useEffect(() => {
    const el = ctaRef.current
    if (!bookable || !el) return setShowBar(false)
    // Marge haute immense : le bouton compte comme « atteint » même une fois dépassé.
    // La barre réapparaît donc aussi quand on remonte d'un coup en haut de la page.
    const observer = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting), { rootMargin: '100000px 0px 0px 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [bookable, id])

  if (!car) return <NotFound />

  const others = available.filter((c) => c.id !== car.id)
  const showForm = editing || !isValid
  const isTaken = isValid && taken.has(car.id)

  const reserve = () => {
    if (!isValid) {
      setTried(true)
      const first = ['city', 'startDate', 'startTime', 'endDate', 'endTime'].find((n) => errors[n])
      const ids = { city: 'detail-city', startDate: 'detail-start-date', startTime: 'detail-start-time', endDate: 'detail-end-date', endTime: 'detail-end-time' }
      document.getElementById(ids[first])?.focus()
      return
    }
    update({ vehicleId: car.id })
    navigate('/reservation')
  }

  const changeDates = () => {
    setEditing(true)
    boxRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="split">
      {/* ---------- Gauche : le véhicule en grand ---------- */}
      <div className="split-media">
        <Photo src={car.imageLarge} alt={car.name} sizes="(max-width: 900px) 100vw, 55vw" fetchPriority="high" />
        <Link to="/vehicules" className="split-back">
          Tous les véhicules
        </Link>
      </div>

      {/* ---------- Droite : infos et réservation ---------- */}
      <div className="split-content">
        <p className="detail-meta">
          {CATEGORY_LABELS[car.category]}, {GEARBOX_LABELS[car.gearbox].toLowerCase()}
        </p>
        <h1>{car.name}</h1>
        <p className="split-price">
          <strong>{car.price} €</strong> / jour
        </p>
        <p className="split-desc">{car.description}</p>

        <CarSpecsGrid car={car} />

        <PriceDetails />

        <VehicleFaq />

        {car.available === false ? (
          <section className="rental-box empty-state" aria-labelledby="rental-title">
            <h2 id="rental-title" className="h-small">
              Momentanément indisponible
            </h2>
            <p className="muted">Ce véhicule n’est pas proposé à la location en ce moment. Découvrez nos autres véhicules ci-dessous.</p>
            <Link className="btn btn-primary" to="/vehicules">
              Voir les véhicules disponibles
            </Link>
          </section>
        ) : (
        <section className="rental-box" aria-labelledby="rental-title" ref={boxRef}>
          <h2 id="rental-title" className="h-small">
            Votre location
          </h2>
          {showForm ? (
            <>
              <SearchForm
                variant="compact"
                idPrefix="detail-"
                submitLabel={editing ? 'Valider' : 'Calculer le prix'}
                onSearch={() => setEditing(false)}
              />
              {tried && !isValid && <p className="field-error">⚠ Complétez votre recherche ci-dessus pour réserver ce véhicule.</p>}
            </>
          ) : (
            <div className="rental-summary">
              <SearchSummary />
              <button type="button" className="btn btn-link" onClick={() => setEditing(true)}>
                Modifier
              </button>
            </div>
          )}

          {isValid && (
            <p className="rental-total">
              <span>
                {days} jour{days > 1 ? 's' : ''} × {car.price} €
              </span>
              <strong>{car.price * days} €</strong>
            </p>
          )}

          <AvailabilityStatus status={status} onRetry={retry} readyText={isTaken ? '' : '✓ Disponible à vos dates'} />

          <div ref={ctaRef}>
          {isTaken ? (
            <div className="taken-box" role="status">
              <p>
                <strong>Déjà loué à ces dates.</strong> Changez vos dates ou choisissez un autre véhicule.
              </p>
              <div className="actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
                  Changer les dates
                </button>
                <Link className="btn btn-link" to="/vehicules">
                  Voir les véhicules disponibles
                </Link>
              </div>
            </div>
          ) : (
          <div className="submit-row">
            <button
              type="button"
              className="btn btn-primary btn-block"
              aria-disabled={!isValid}
              aria-describedby={!isValid ? 'reserve-reason' : undefined}
              onClick={reserve}
            >
              Réserver ce véhicule
            </button>
            {!isValid && (
              <p className="disabled-reason" id="reserve-reason">
                Bouton inactif : indiquez le lieu, les dates et les heures pour voir le prix.
              </p>
            )}
          </div>
          )}
          </div>
          <p className="muted small">Paiement à la prise en charge. Annulation possible depuis la page Contact.</p>
        </section>
        )}

        <nav className="other-cars" aria-label="Autres véhicules">
          <h2 className="h-small">Autres véhicules</h2>
          <ul>
            {others.map((c) => (
              <li key={c.id}>
                <Link to={`/vehicules/${c.id}`}>
                  <Photo src={c.image} widths={[384]} sizes="76px" loading="lazy" />
                  <span>
                    <strong>{c.name}</strong>
                    <small>{c.price} € / jour</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {showBar && (
        <div className="book-bar" role="region" aria-label="Réserver">
          <p>
            <strong>{isValid ? `${car.price * days} €` : `${car.price} €`}</strong>
            <small>{isTaken ? 'Déjà loué à ces dates' : isValid ? `TTC pour ${days} jour${days > 1 ? 's' : ''}` : 'TTC par jour'}</small>
          </p>
          <button type="button" className={`btn ${isTaken ? 'btn-secondary' : 'btn-primary'}`} onClick={isTaken ? changeDates : reserve}>
            {isTaken ? 'Changer les dates' : isValid ? 'Réserver' : 'Compléter ma recherche'}
          </button>
        </div>
      )}
    </div>
  )
}
