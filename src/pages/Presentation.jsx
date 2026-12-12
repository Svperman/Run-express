import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { SLIDES } from '../data.js'
import { usePageDescription, usePageTitle } from '../utils.js'

const COMMITMENTS = [
  'Le prix TTC, options comprises, s’affiche avant que vous envoyiez votre demande.',
  'Le dépôt de garantie, la franchise et les conditions d’annulation sont écrits dans nos conditions générales.',
  'Les clés vous sont remises à l’aéroport Roland-Garros, à Pierrefonds ou en ville.',
  'Chaque demande de réservation reçoit une réponse par e-mail.',
]

export default function Presentation() {
  usePageTitle('Présentation')
  usePageDescription('Run Express, location de voitures à La Réunion : notre mission, nos engagements et notre flotte.')

  return (
    <>
      <PageHero
        title="Qui sommes-nous ?"
        subtitle="Run Express loue des citadines, des SUV et des berlines à La Réunion."
        image={SLIDES[1]}
      />
      <main className="page about">
        <section className="about-block" aria-labelledby="about-activity">
          <h2 id="about-activity">Notre activité</h2>
          <p>
            Des plages de l’Ouest aux cirques, en passant par le Piton de la Fournaise, La Réunion se découvre sur la
            route. Run Express met à votre disposition des voitures pour vos déplacements sur l’île, que vous soyez de
            passage pour quelques jours ou installé ici.
          </p>
          <p>
            Nous proposons une citadine pour la ville, un SUV pour les routes de montagne et une berline premium pour
            les longs trajets. Les caractéristiques et le prix de chaque véhicule sont indiqués sur sa fiche.
          </p>
        </section>

        <section className="about-block" aria-labelledby="about-commitments">
          <h2 id="about-commitments">Nos engagements</h2>
          <ul className="about-list">
            {COMMITMENTS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section className="about-block about-end" aria-labelledby="about-book">
          <h2 id="about-book">Réserver un véhicule</h2>
          <p>Choisissez votre lieu de prise en charge et vos dates pour voir les véhicules disponibles.</p>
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
