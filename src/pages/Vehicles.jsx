import { Photo } from '../img.jsx'
import { Link } from 'react-router-dom'
import { CATEGORY_LABELS, GEARBOX_LABELS } from '../data.js'
import { useFleet, useUnavailable } from '../fleet.jsx'
import AvailabilityStatus from '../components/AvailabilityStatus.jsx'
import { VehicleListSkeleton } from '../components/Skeleton.jsx'
import { CarSpecsInline } from '../components/CarSpecs.jsx'
import { usePersistentState } from '../hooks.js'
import { usePageDescription, usePageTitle } from '../utils.js'
import { Field } from '../components/Form.jsx'
import { SearchForm, useSearch } from '../search.jsx'

const ALL = { category: 'all', gearbox: 'all' }

export default function Vehicles() {
  usePageTitle('Nos véhicules')
  usePageDescription('Nos voitures de location à La Réunion : citadine, SUV, berline premium. Prix TTC par jour, total calculé selon vos dates.')
  const { search, isValid, days } = useSearch()
  const [filters, setFilters] = usePersistentState('runexpress:filters', ALL)
  const filtersActive = filters.category !== 'all' || filters.gearbox !== 'all'
  const { available: CARS, ready } = useFleet()
  const { taken, status, retry } = useUnavailable()
  const cars = CARS.filter(
    (c) =>
      (filters.category === 'all' || c.category === filters.category) &&
      (filters.gearbox === 'all' || c.gearbox === filters.gearbox)
  )

  return (
    <main className="page-simple">
      <h1>Nos véhicules</h1>

      <section className="panel" aria-label="Votre recherche">
        <SearchForm variant="compact" submitLabel="Mettre à jour" secondary idPrefix="list-" />
      </section>

      <div className="list-toolbar">
        <p className="muted" aria-live="polite">
          {ready ? `${cars.length} véhicule${cars.length > 1 ? 's' : ''}` : 'Chargement des véhicules'}
          {ready && isValid ? `, prix pour ${days} jour${days > 1 ? 's' : ''} à ${search.city}` : ''}
        </p>
        <div className="filters">
          <Field id="filter-category" label="Catégorie">
            <select id="filter-category" className={filters.category !== 'all' ? 'is-active' : ''} value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
              <option value="all">Toutes</option>
              <option value="citadine">Citadine</option>
              <option value="suv">SUV</option>
              <option value="premium">Premium</option>
            </select>
          </Field>
          <Field id="filter-gearbox" label="Boîte de vitesses">
            <select id="filter-gearbox" className={filters.gearbox !== 'all' ? 'is-active' : ''} value={filters.gearbox} onChange={(e) => setFilters((f) => ({ ...f, gearbox: e.target.value }))}>
              <option value="all">Toutes</option>
              <option value="manual">Manuelle</option>
              <option value="automatic">Automatique</option>
            </select>
          </Field>
          {filtersActive && (
            <button type="button" className="btn btn-link" onClick={() => setFilters(ALL)}>
              Retirer les filtres
            </button>
          )}
        </div>
      </div>

      {ready && <AvailabilityStatus status={status} onRetry={retry} readyText="✓ Disponibilités à jour pour vos dates" />}

      {!ready ? (
        <VehicleListSkeleton />
      ) : cars.length ? (
        <ul className="vehicle-list">
          {[...cars].sort((a, b) => taken.has(a.id) - taken.has(b.id)).map((car) => {
            const selected = car.id === search.vehicleId
            const isTaken = taken.has(car.id)
            return (
              <li key={car.id} className={`vehicle-row ${selected ? 'selected' : ''} ${isTaken ? 'is-taken' : ''}`}>
                <Photo src={car.image} alt={car.name} widths={[384, 640, 828]} sizes="(max-width: 700px) 90vw, 280px" loading="lazy" />
                <div className="vehicle-row-info">
                  <h2>
                    {car.name}
                    {selected && <span className="selected-pill">Votre choix</span>}
                  </h2>
                  <p className="muted">
                    {CATEGORY_LABELS[car.category]}, {GEARBOX_LABELS[car.gearbox].toLowerCase()}
                  </p>
                  <CarSpecsInline car={car} />
                </div>
                <div className="vehicle-row-price">
                  <p>
                    <strong>{car.price} €</strong> / jour
                  </p>
                  {isTaken && <p className="taken-note">Déjà loué à ces dates</p>}
                  {isValid && !isTaken && (
                    <p className="muted">
                      {car.price * days} € pour {days} jour{days > 1 ? 's' : ''}
                    </p>
                  )}
                  <Link className={`btn ${selected ? 'btn-secondary' : 'btn-primary'}`} to={`/vehicules/${car.id}`}>
                    {selected ? 'Revoir ce véhicule' : 'Voir le véhicule'}
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="empty-state">
          <h2>Aucun véhicule ne correspond à ces filtres</h2>
          <p className="muted">Retirez un filtre pour voir les autres modèles, ou demandez-nous un véhicule particulier.</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => setFilters(ALL)}>
              Voir tous les véhicules
            </button>
            <Link className="btn btn-secondary" to="/contact">
              Demander un véhicule
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}
