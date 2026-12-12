import { Armchair, Fuel, Leaf, Luggage, Navigation, Snowflake, Users } from 'lucide-react'

// Boîte de vitesses : grille en H (Lucide n'a pas d'icône de levier), même trait que les autres.
function GearshiftIcon({ size = 20, strokeWidth = 1.75, ...props }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="5" cy="5" r="2" /><circle cx="12" cy="5" r="2" /><circle cx="19" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" /><circle cx="12" cy="19" r="2" />
      <path d="M5 7v10M12 7v10M19 7v5H5" />
    </svg>
  )
}

// Portière de voiture vue de côté (vitre inclinée + poignée), même trait que Lucide.
function CarDoorIcon({ size = 20, strokeWidth = 1.75, ...props }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12.5 10.5 4H19a1 1 0 0 1 1 1v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M6.5 11.5 11.2 6.5H17.5v5Z" />
      <path d="M14 15.5h3" />
    </svg>
  )
}

const GEARBOX_SHORT = { manual: 'Manuelle', automatic: 'Automatique' }
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`

// Liste des caractéristiques, dans l'ordre d'affichage.
export function carFeatures(car) {
  const s = car.specs
  return [
    { key: 'seats', Icon: Users, label: 'Places', value: String(s.seats), short: plural(s.seats, 'place') },
    { key: 'doors', Icon: CarDoorIcon, label: 'Portes', value: String(s.doors), short: plural(s.doors, 'porte') },
    { key: 'bags', Icon: Luggage, label: 'Bagages', value: plural(s.bags, 'valise'), short: plural(s.bags, 'valise') },
    { key: 'fuel', Icon: s.fuel === 'Hybride' ? Leaf : Fuel, label: 'Carburant', value: s.fuel, short: s.fuel },
    { key: 'gearbox', Icon: GearshiftIcon, label: 'Boîte', value: GEARBOX_SHORT[car.gearbox], short: GEARBOX_SHORT[car.gearbox] },
    { key: 'ac', Icon: Snowflake, label: 'Climatisation', value: s.ac ? 'Oui' : 'Non', short: s.ac ? 'Clim' : 'Sans clim' },
  ]
}

const EXTRA_ICONS = { gps: Navigation, seat: Armchair }

// Ligne compacte (liste des véhicules, accueil). only : limiter à certaines clés.
export function CarSpecsInline({ car, only }) {
  const items = carFeatures(car).filter((f) => !only || only.includes(f.key))
  return (
    <ul className="spec-icons" aria-label="Caractéristiques">
      {items.map(({ key, Icon, label, short }) => (
        <li key={key} title={label}>
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{short}</span>
        </li>
      ))}
    </ul>
  )
}

// Grille détaillée (fiche véhicule) : icône, libellé, valeur.
export function CarSpecsGrid({ car }) {
  const extras = (car.extras || []).map(([icon, label, value]) => ({ key: label, Icon: EXTRA_ICONS[icon] || Navigation, label, value }))
  return (
    <dl className="specs">
      {[...carFeatures(car), ...extras].map(({ key, Icon, label, value }) => (
        <div key={key}>
          <span className="spec-icon" aria-hidden="true">
            <Icon size={20} strokeWidth={1.75} />
          </span>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
