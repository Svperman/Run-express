import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { DangerZone, Field, SubmitButton, UndoToast } from '../components/Form.jsx'
import { CONTACT, DEMO, filled } from '../data.js'
import { useForm } from '../hooks.js'
import { api } from '../api.js'
import { usePageDescription, usePageTitle } from '../utils.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_MESSAGE = 10

const FIELDS = {
  name: { id: 'contact-name', label: 'Nom et prénom' },
  email: { id: 'contact-email', label: 'E-mail', hint: 'Nous vous répondons à cette adresse.' },
  subject: { id: 'contact-subject', label: 'Sujet' },
  message: { id: 'contact-message', label: 'Message', hint: 'Pour une réservation, indiquez le véhicule et les dates.' },
}

const EMPTY = { name: '', email: '', subject: '', message: '' }

// Seules les coordonnées remplies dans data.js sont affichées.
const DETAILS = [
  ['Téléphone', CONTACT.phone],
  ['E-mail', CONTACT.email],
  ['Adresse', CONTACT.address],
].filter(([, value]) => filled(value))

export default function Contact() {
  usePageTitle('Contact')
  usePageDescription('Contactez Run Express pour une question, un devis ou une modification de réservation de voiture à La Réunion.')
  const [sent, setSent] = useState(null)
  const [undo, setUndo] = useState(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const form = useForm({
    storageKey: 'runexpress:contact-draft',
    initial: EMPTY,
    fields: FIELDS,
    validate: (v) => {
      const e = {}
      if (!v.name.trim()) e.name = 'Indiquez votre nom pour que nous sachions à qui répondre.'
      if (!v.email.trim()) e.email = 'Indiquez votre adresse e-mail : c’est là que nous vous répondrons.'
      else if (!EMAIL_RE.test(v.email.trim()))
        e.email = 'Cette adresse semble incomplète : vérifiez le « @ » et la fin (exemple : nom@exemple.com).'
      if (!v.subject) e.subject = 'Choisissez le sujet le plus proche de votre demande, ou « Autre ».'
      const len = v.message.trim().length
      if (!len) e.message = 'Écrivez votre message.'
      else if (len < MIN_MESSAGE)
        e.message = `Votre message est un peu court : précisez votre demande (encore ${MIN_MESSAGE - len} caractère${MIN_MESSAGE - len > 1 ? 's' : ''} minimum).`
      return e
    },
  })
  const hasDraft = Object.values(form.values).some((v) => String(v).trim())

  const onSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    if (!form.isValid) {
      form.revealErrors()
      return
    }
    setSending(true)
    setSendError('')
    try {
      await api('messages', { method: 'POST', body: form.values })
    } catch (err) {
      setSending(false)
      setSendError(
        err.code === 'store_not_configured'
          ? 'L’envoi de messages est momentanément indisponible. Votre message est gardé : réessayez plus tard.'
          : `${err.message} Votre message est gardé.`,
      )
      return
    }
    setSending(false)
    setSent({ name: form.values.name, email: form.values.email })
    form.reset()
  }

  const clear = () => {
    setUndo(form.values)
    form.reset()
  }

  return (
    <>
      <PageHero title="Contactez-nous" subtitle="Une question, une demande particulière ? Écrivez-nous." />
      <main className="page">
        <div className="contact-grid">
          <section className="panel">
            {sent ? (
              <div className="confirmation" role="status">
                <h2>✓ Message envoyé</h2>
                <p>
                  Merci {sent.name} ! Nous avons bien reçu votre message et vous répondrons à {sent.email}.
                </p>
                <div className="actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setSent(null)}>
                    Écrire un autre message
                  </button>
                  <Link className="btn btn-link" to="/faq">
                    Consulter la FAQ
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <h2>Envoyer un message</h2>
                <p className="muted">
                  Tous les champs sont obligatoires.{' '}
                  <span className="saved-note">✓ Votre message est gardé si vous quittez la page.</span>
                </p>
                <form onSubmit={onSubmit} noValidate>
                  <div className="booking-grid">
                    <Field {...FIELDS.name} error={form.errorFor('name')}>
                      <input autoComplete="name" {...form.field('name')} />
                    </Field>
                    <Field {...FIELDS.email} error={form.errorFor('email')}>
                      <input type="email" inputMode="email" autoComplete="email" {...form.field('email')} />
                    </Field>
                    <Field {...FIELDS.subject} className="full" error={form.errorFor('subject')}>
                      <select {...form.field('subject')}>
                        <option value="">Choisissez un sujet</option>
                        <option>Question sur une réservation</option>
                        <option>Modifier ou annuler une réservation</option>
                        <option>Demande de devis</option>
                        <option>Autre</option>
                      </select>
                    </Field>
                    <Field {...FIELDS.message} className="full" error={form.errorFor('message')}>
                      <textarea rows="6" {...form.field('message')} />
                    </Field>
                  </div>
                  {sendError && (
                    <p className="form-alert" role="alert">
                      ⚠ {sendError}
                    </p>
                  )}
                  <p className="form-notice">
                    Vos informations servent uniquement à vous répondre et sont supprimées après 1 an. Voir notre{' '}
                    <Link to="/confidentialite">politique de confidentialité</Link>.
                  </p>
                  <SubmitButton id="contact-submit" isValid={form.isValid} missing={form.missingLabels} busy={sending}>
                    Envoyer le message
                  </SubmitButton>
                  {hasDraft && (
                    <DangerZone>
                      <button type="button" className="btn btn-danger-link" onClick={clear}>
                        Effacer le message
                      </button>
                    </DangerZone>
                  )}
                </form>
              </>
            )}
          </section>

          <aside className="panel contact-info">
            {DETAILS.length ? (
              <>
                <h2>Nos coordonnées</h2>
                <dl>
                  {DETAILS.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <>
                <h2>Écrivez-nous</h2>
                <p>Le formulaire est le moyen de nous joindre. Nous vous répondons par e-mail.</p>
                <p>
                  Votre réponse est peut-être déjà dans la <Link to="/faq">FAQ</Link>.
                </p>
              </>
            )}
            <h3>Horaires{DEMO && ' (exemple)'}</h3>
            <table className="hours">
              <tbody>
                {CONTACT.hours.map(([day, time]) => (
                  <tr key={day}>
                    <th scope="row">{day}</th>
                    <td>{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </div>
      </main>
      <UndoToast
        message={undo ? 'Votre message a été effacé.' : ''}
        onUndo={() => {
          form.setValues(undo)
          setUndo(null)
        }}
        onClose={() => setUndo(null)}
      />
    </>
  )
}
