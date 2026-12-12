import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { CARS, SLIDES } from '../data.js'
import { usePageTitle } from '../utils.js'

const VALUES = [
  {
    title: 'Fiabilité',
    text: 'Des véhicules récents, entretenus et contrôlés avant chaque location, pour rouler l’esprit tranquille.',
  },
  {
    title: 'Simplicité',
    text: 'Une réservation en quelques clics, des tarifs clairs à la journée et aucune démarche compliquée.',
  },
  {
    title: 'Rapidité',
    text: 'Une remise des clés rapide en ville ou à l’aéroport : vous partez dès votre arrivée.',
  },
]

export default function Presentation() {
  usePageTitle('Présentation')
  const minPrice = Math.min(...CARS.map((c) => c.price))

  return (
    <>
      <PageHero
        title="Qui sommes-nous ?"
        subtitle="Run Express, la location de voiture pensée pour découvrir La Réunion en toute liberté."
        image={SLIDES[1]}
      />
      <main className="page">
        <section className="panel two-cols">
          <div>
            <h2>Notre mission</h2>
            <p>
              Des plages de l’Ouest aux cirques, en passant par le Piton de la Fournaise, La Réunion se découvre
              sur la route. Run Express vous propose des voitures fiables, simples à réserver et prêtes à partir,
              pour que vous profitiez de l’île sans contrainte.
            </p>
            <p>
              Que vous soyez de passage pour quelques jours ou installé sur l’île, nous vous accompagnons avec une
              flotte adaptée à chaque trajet : citadine pour la ville, SUV pour les routes de montagne, berline
              premium pour plus de confort.
            </p>
          </div>
          <ul className="key-figures">
            <li>
              <strong>{CARS.length}</strong>
              <span>catégories de véhicules</span>
            </li>
            <li>
              <strong>dès {minPrice} €</strong>
              <span>par jour</span>
            </li>
            <li>
              <strong>2</strong>
              <span>aéroports desservis</span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="page-section-title">Nos engagements</h2>
          <div className="values">
            {VALUES.map((v) => (
              <article className="panel" key={v.title}>
                <h3>{v.title}</h3>
                <p className="muted">{v.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel cta">
          <div>
            <h2>Prêt à prendre la route ?</h2>
            <p className="muted">Consultez nos véhicules disponibles et réservez en quelques minutes.</p>
          </div>
          <div className="actions">
            <Link className="btn btn-primary" to="/vehicules">
              Voir les véhicules
            </Link>
            <Link className="btn btn-secondary" to="/contact">
              Nous contacter
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
