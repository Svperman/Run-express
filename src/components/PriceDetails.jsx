import { Check, Minus, ShieldCheck, Wallet } from 'lucide-react'
import { INCLUDED, LEGAL, NOT_INCLUDED, OPTIONS, filled, optionLabel } from '../data.js'
import { Link } from 'react-router-dom'

// Affichés seulement une fois les montants remplis dans data.js.
const hasDeposit = filled(LEGAL.rental.deposit)
const hasFranchise = filled(LEGAL.rental.franchise)

/** Tout ce qu'il faut savoir sur le prix, avant de réserver. */
export default function PriceDetails() {
  return (
    <section className="price-details" aria-labelledby="price-details-title">
      <h2 id="price-details-title" className="h-small">
        Ce que comprend le prix
      </h2>
      <div className="price-cols">
        <ul className="price-list yes" aria-label="Compris dans le prix">
          {INCLUDED.map((item) => (
            <li key={item}>
              <Check size={18} strokeWidth={2} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <ul className="price-list no" aria-label="Non compris">
          {NOT_INCLUDED.map((item) => (
            <li key={item}>
              <Minus size={18} strokeWidth={2} aria-hidden="true" />
              <span>
                <span className="visually-hidden">Non compris : </span>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {(hasDeposit || hasFranchise) && (
        <dl className="price-facts">
          {hasDeposit && (
            <div>
              <dt>
                <Wallet size={18} strokeWidth={1.75} aria-hidden="true" /> Dépôt de garantie
              </dt>
              <dd>
                {LEGAL.rental.deposit}
                <small>Bloqué sur votre carte au départ, libéré au retour.</small>
              </dd>
            </div>
          )}
          {hasFranchise && (
            <div>
              <dt>
                <ShieldCheck size={18} strokeWidth={1.75} aria-hidden="true" /> Franchise
              </dt>
              <dd>
                {LEGAL.rental.franchise}
                <small>Montant maximum à votre charge en cas de dommages ou de vol.</small>
              </dd>
            </div>
          )}
        </dl>
      )}

      <h3 className="h-small">Options (à choisir lors de la réservation)</h3>
      <ul className="price-options">
        {OPTIONS.map((o) => (
          <li key={o.id}>
            <span>{o.label}</span>
            <strong>{optionLabel(o)}</strong>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Prix TTC. Détails dans nos <Link to="/conditions-generales">conditions générales de location</Link>.
      </p>
    </section>
  )
}
