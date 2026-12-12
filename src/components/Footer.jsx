import { Link } from 'react-router-dom'
import { CONTACT, LEGAL_NAV, LOCATIONS, SITEMAP } from '../data.js'
import { V } from '../pages/Legal.jsx'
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
            <li>
              Téléphone : <V>{CONTACT.phone}</V>
            </li>
            <li>
              E-mail : <V>{CONTACT.email}</V>
            </li>
            <li>
              <Link to="/contact">Formulaire de contact</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Run Express. Prix en euros TTC.</p>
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
