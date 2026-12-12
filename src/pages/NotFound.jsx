import { Link, useLocation } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { SITEMAP } from '../data.js'
import { usePageTitle } from '../utils.js'

export default function NotFound() {
  usePageTitle('Page introuvable')
  const { pathname } = useLocation()
  return (
    <>
      <PageHero title="Page introuvable" subtitle={`L’adresse « ${pathname} » n’existe pas ou a été déplacée.`} />
      <main className="page">
        <div className="empty-state">
          <h2>Où souhaitez-vous aller ?</h2>
          <p className="muted">Voici les pages du site :</p>
          <ul className="link-list">
            {SITEMAP.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <div className="actions">
            <Link className="btn btn-primary" to="/vehicules">
              Voir les véhicules
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
