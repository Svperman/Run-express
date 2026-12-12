import { Link } from 'react-router-dom'
import { Car, Clock, Euro, MousePointerClick, Plane, ShieldCheck } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import { SLIDES } from '../data.js'
import { useFleet } from '../fleet.jsx'
import { usePageDescription, usePageTitle } from '../utils.js'

const VALUES = [
  {
    Icon: ShieldCheck,
    title: 'Fiabilité',
    text: 'Des véhicules récents, entretenus et contrôlés avant chaque location, pour rouler l’esprit tranquille.',
  },
  {
    Icon: MousePointerClick,
    title: 'Simplicité',
    text: 'Une réservation en quelques clics, des tarifs clairs à la journée et aucune démarche compliquée.',
  },
  {
    Icon: Clock,
    title: 'Rapidité',
    text: 'Une remise des clés rapide en ville ou à l’aéroport : vous partez dès votre arrivée.',
  },
]

export default function Presentation() {
  usePageTitle('Présentation')
  usePageDescription('Run Express, location de voitures à La Réunion : notre mission, nos engagements et notre flotte.')
  const { available: CARS } = useFleet()
  const minPrice = CARS.length ? Math.min(...CARS.map((c) => c.price)) : 0
  const categories = new Set(CARS.map((c) => c.category)).size

  return (
    <>
      <PageHero
        title="Qui sommes-nous ?"
        subtitle="Run Express, la location de voiture pensée pour découvrir La Réunion en toute liberté."
        image={SLIDES[1]}
      />
      <main className="page about">
        <section className="about-mission squircle">
          <div className="about-text">
            <p className="eyebrow dark">Notre mission</p>
            <h2>Découvrir La Réunion, simplement</h2>
            <p>
              Des plages de l’Ouest aux cirques, en passant par le Piton de la Fournaise, La Réunion se découvre
              sur la route. Run Express vous propose des voitures fiables, simples à réserver et prêtes à partir,
              pour que vous profitiez de l’île sans contrainte.
            </p>
            <p>
              De passage pour quelques jours ou installé sur l’île, vous trouvez chez nous le véhicule adapté à
              chaque trajet : citadine pour la ville, SUV pour les routes de montagne, berline premium pour plus
              de confort.
            </p>
          </div>
          <ul className="about-figures">
            <li className="squircle">
              <span className="about-icon squircle" aria-hidden="true">
                <Car size={22} strokeWidth={1.75} />
              </span>
              <strong>{categories}</strong>
              <span>catégories de véhicules</span>
            </li>
            <li className="squircle">
              <span className="about-icon squircle" aria-hidden="true">
                <Euro size={22} strokeWidth={1.75} />
              </span>
              <strong>dès {minPrice} €</strong>
              <span>par jour, tout compris</span>
            </li>
            <li className="squircle">
              <span className="about-icon squircle" aria-hidden="true">
                <Plane size={22} strokeWidth={1.75} />
              </span>
              <strong>2</strong>
              <span>aéroports desservis</span>
            </li>
          </ul>
        </section>

        <section className="about-values" aria-labelledby="values-title">
          <div className="section-head">
            <p className="eyebrow dark">Nos engagements</p>
            <h2 id="values-title">Ce sur quoi vous pouvez compter</h2>
          </div>
          <div className="about-cards">
            {VALUES.map(({ Icon, title, text }) => (
              <article className="about-card squircle" key={title}>
                <span className="about-icon squircle" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-cta squircle">
          <div>
            <h2>Prêt à prendre la route ?</h2>
            <p>Consultez nos véhicules disponibles et réservez en quelques minutes.</p>
          </div>
          <div className="actions">
            <Link className="btn btn-primary" to="/vehicules">
              Voir les véhicules
            </Link>
            <Link className="btn btn-outline-light" to="/contact">
              Nous contacter
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
