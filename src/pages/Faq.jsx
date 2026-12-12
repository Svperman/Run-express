import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { Field } from '../components/Form.jsx'
import { FAQ, SLIDES } from '../data.js'
import { usePersistentState } from '../hooks.js'
import { normalize, usePageDescription, usePageTitle } from '../utils.js'

const SUGGESTIONS = ['caution', 'annulation', 'aéroport', 'documents', 'carburant']

export default function Faq() {
  usePageTitle('FAQ')
  usePageDescription('Questions fréquentes sur la location de voiture Run Express : réservation, documents, caution, carburant, annulation.')
  const [query, setQuery] = usePersistentState('runexpress:faq-query', '')
  // Questions ouvertes gardées pendant la visite
  const [openItems, setOpenItems] = usePersistentState('runexpress:faq-open', [])

  const q = normalize(query.trim())
  const sections = useMemo(() => {
    if (!q) return FAQ
    return FAQ.map((s) => ({
      ...s,
      items: s.items.filter((i) => normalize(`${i.q} ${i.a}`).includes(q)),
    })).filter((s) => s.items.length)
  }, [q])
  const count = sections.reduce((n, s) => n + s.items.length, 0)

  const toggle = (question, isOpen) =>
    setOpenItems((list) => (isOpen ? [...new Set([...list, question])] : list.filter((x) => x !== question)))

  return (
    <>
      <PageHero title="Questions fréquentes" subtitle="Réservation, documents, caution et prise en charge du véhicule." image={SLIDES[2]} />
      <main className="page">
        <div className="panel faq-search">
          <Field id="faq-search" label="Rechercher une question" hint="Tapez un mot-clé : les réponses se filtrent au fur et à mesure.">
            <input
              id="faq-search"
              type="search"
              aria-describedby="faq-search-hint faq-count"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Field>
          <p id="faq-count" className="muted" aria-live="polite">
            {q ? `${count} réponse${count > 1 ? 's' : ''} pour « ${query.trim()} »` : `${count} questions`}
            {q && (
              <>
                {' '}
                <button type="button" className="btn btn-link" onClick={() => setQuery('')}>
                  Voir toutes les questions
                </button>
              </>
            )}
          </p>
        </div>

        {sections.map((s) => (
          <section key={s.section} className="faq-section">
            <h2 className="page-section-title">{s.section}</h2>
            <div className="faq-list">
              {s.items.map((item) => (
                <details
                  key={item.q}
                  className="faq-item"
                  open={Boolean(q) || openItems.includes(item.q)}
                  onToggle={(e) => !q && toggle(item.q, e.currentTarget.open)}
                >
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}

        {count === 0 && (
          <div className="empty-state">
            <h3>Aucune réponse pour « {query.trim()} »</h3>
            <p className="muted">Essayez un autre mot, par exemple :</p>
            <p className="faq-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <span key={s}>
                  {i > 0 && ', '}
                  <button type="button" className="btn btn-link" onClick={() => setQuery(s)}>
                    {s}
                  </button>
                </span>
              ))}
            </p>
            <p className="muted">Ou posez-nous directement votre question, nous vous répondons rapidement.</p>
            <div className="actions">
              <Link className="btn btn-primary" to="/contact">
                Poser ma question
              </Link>
              <button type="button" className="btn btn-secondary" onClick={() => setQuery('')}>
                Voir toutes les questions
              </button>
            </div>
          </div>
        )}

        {count > 0 && (
          <section className="panel cta">
            <div>
              <h2>Vous ne trouvez pas votre réponse ?</h2>
              <p className="muted">Notre équipe vous répond rapidement.</p>
            </div>
            <div className="actions">
              <Link className="btn btn-primary" to="/contact">
                Nous contacter
              </Link>
            </div>
          </section>
        )}
      </main>
    </>
  )
}
