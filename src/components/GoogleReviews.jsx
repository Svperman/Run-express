import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { api } from '../api.js'

const Stars = ({ value, size = 16 }) => (
  <span className="stars" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} size={size} strokeWidth={1.5} className={i <= Math.round(value) ? 'on' : ''} />
    ))}
  </span>
)

/** Vrais avis Google (aucun avis inventé). Ne s'affiche que si l'API Google est configurée. */
export default function GoogleReviews() {
  const [data, setData] = useState(null)
  useEffect(() => {
    api('reviews').then(setData).catch(() => {})
  }, [])
  if (!data?.rating || !data.reviews?.length) return null

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <div className="reviews-head">
        <div>
          <p className="eyebrow dark">Avis clients</p>
          <h2 id="reviews-title">Ils ont roulé avec nous</h2>
        </div>
        <a className="reviews-score" href={data.url} target="_blank" rel="noopener noreferrer">
          <strong>{data.rating.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
          <span>
            <Stars value={data.rating} size={18} />
            <span>
              {data.count} avis sur Google
              <span className="visually-hidden"> (note moyenne sur 5, ouvre Google Maps)</span>
            </span>
          </span>
        </a>
      </div>
      <ul className="review-list">
        {data.reviews.slice(0, 3).map((r, i) => (
          <li key={i} className="review-card squircle">
            <p className="review-rating">
              <Stars value={r.rating} />
              <span className="visually-hidden">{r.rating} sur 5</span>
            </p>
            <blockquote>{r.text.length > 320 ? `${r.text.slice(0, 320).trim()}…` : r.text}</blockquote>
            <p className="review-author">
              {r.authorUrl ? (
                <a href={r.authorUrl} target="_blank" rel="noopener noreferrer">
                  {r.author}
                </a>
              ) : (
                r.author
              )}
              {r.when && <span> · {r.when}</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="reviews-source">
        Avis publiés sur Google, affichés sans tri ni modification de notre part (sélection fournie par Google).{' '}
        <a href={data.url} target="_blank" rel="noopener noreferrer">
          Voir tous les avis
        </a>
      </p>
    </section>
  )
}
