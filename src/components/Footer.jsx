import { Link } from 'react-router-dom'
import { CONTACT, SITEMAP } from '../data.js'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Link to="/" className="logo">
            <Logo />
          </Link>
          <p>Location simple, départ rapide. Des voitures fiables pour explorer La Réunion.</p>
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
        <div>
          <h3>Nous contacter</h3>
          <ul>
            <li>Téléphone : {CONTACT.phone}</li>
            <li>E-mail : {CONTACT.email}</li>
            <li>
              <Link to="/contact">Formulaire de contact</Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="footer-bottom">© {new Date().getFullYear()} Run Express · Location simple, départ rapide.</p>
    </footer>
  )
}
