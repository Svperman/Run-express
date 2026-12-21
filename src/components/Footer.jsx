import { Link } from 'react-router-dom'
import { CONTACT, DEMO, LEGAL_NAV, LOCATIONS, SITEMAP, filled } from '../data.js'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Link to="/" className="logo">
            <Logo />
          </Link>
          <p>Location de voitures à La Réunion, aux aéroports Roland-Garros et Pierrefonds et en ville.</p>
        </div>
        <nav aria-label="Plan du site">
          <h3>Plan du site</h3>
          <ul>
            {SITEMAP.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Nos lieux de location">
          <h3>Nos lieux</h3>
          <ul>
            {LOCATIONS.map((l) => (
              <li key={l.slug}>
                <Link to={`/location-voiture/${l.slug}`}>{l.short}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3>Nous contacter</h3>
          <ul>
            {filled(CONTACT.phone) && <li>Téléphone : {CONTACT.phone}</li>}
            {filled(CONTACT.email) && <li>E-mail : {CONTACT.email}</li>}
            <li>
              <Link className="btn btn-outline-light" to="/contact">
                Nous écrire
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Run Express. {DEMO ? 'Site de démonstration, entreprise fictive.' : 'Prix en euros TTC.'}</p>
        <nav aria-label="Informations légales">
          <ul className="footer-legal">
            {LEGAL_NAV.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
