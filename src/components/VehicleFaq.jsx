import { Link } from 'react-router-dom'
import { FAQ, VEHICLE_FAQ } from '../data.js'

const ITEMS = VEHICLE_FAQ.map((q) => FAQ.flatMap((s) => s.items).find((i) => i.q === q)).filter(Boolean)

/** Les questions que l'on se pose juste avant de réserver. */
export default function VehicleFaq() {
  return (
    <section className="vehicle-faq" aria-labelledby="vehicle-faq-title">
      <h2 id="vehicle-faq-title" className="h-small">
        Avant de réserver
      </h2>
      <div className="faq-list">
        {ITEMS.map((item) => (
          <details key={item.q} className="faq-item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
      <p className="vehicle-faq-more">
        <Link to="/faq">Toutes les questions</Link>
        <Link to="/contact">Poser une question</Link>
      </p>
    </section>
  )
}
