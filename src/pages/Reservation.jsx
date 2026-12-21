import { Photo } from '../img.jsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFleet, useUnavailable } from '../fleet.jsx'
import { CGL_VERSION, DEMO, OPTIONS, optionLabel, optionPrice, optionsTotal } from '../data.js'
import { downloadIcs } from '../calendar.js'
import { api } from '../api.js'
import { useForm, usePersistentState } from '../hooks.js'
import { usePageTitle } from '../utils.js'
import { ReservationSkeleton } from '../components/Skeleton.jsx'
import { DangerZone, Field, Progress, SubmitButton, UndoToast } from '../components/Form.jsx'
import { SearchForm, formatDateTime, useSearch } from '../search.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const FIELDS = {
  lastName: { id: 'last-name', label: 'Nom' },
  firstName: { id: 'first-name', label: 'Prénom' },
  email: { id: 'email', label: 'E-mail', hint: DEMO ? 'Démonstration : aucun e-mail ne sera envoyé.' : 'Nous vous répondons à cette adresse.' },
  phone: { id: 'phone', label: 'Téléphone', hint: DEMO ? 'Démonstration : inutile de donner un vrai numéro.' : 'Utile si nous devons vous joindre le jour J.' },
  deliveryAddress: { id: 'delivery-address', label: 'Adresse de livraison', hint: 'Hôtel ou domicile : adresse complète et commune.' },
  payment: { id: 'pay-agency', label: 'Mode de paiement' },
  terms: { id: 'terms', label: 'Conditions générales' },
}

const EMPTY = { lastName: '', firstName: '', email: '', phone: '', options: [], deliveryAddress: '', payment: 'agency', terms: false }

export default function Reservation() {
  usePageTitle('Réservation')
  const { search, isValid: searchValid, days, update } = useSearch()
  const { cars, ready } = useFleet()
  const { taken } = useUnavailable()
  const car = cars.find((c) => c.id === search.vehicleId)
  const [confirmed, setConfirmed] = usePersistentState('runexpress:confirmed', null)
  const [undo, setUndo] = useState(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const form = useForm({
    storageKey: 'runexpress:booking-draft',
    initial: EMPTY,
    fields: FIELDS,
    validate: (v) => {
      const e = {}
      if (!v.lastName.trim()) e.lastName = 'Indiquez votre nom, tel qu’il figure sur votre permis.'
      if (!v.firstName.trim()) e.firstName = 'Indiquez votre prénom.'
      if (!v.email.trim()) e.email = 'Indiquez votre e-mail pour recevoir la confirmation.'
      else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Adresse incomplète : vérifiez le « @ » et la fin (exemple : nom@exemple.com).'
      const digits = v.phone.replace(/\D/g, '')
      if (v.phone.trim() && (digits.length < 9 || digits.length > 15))
        e.phone = 'Vérifiez le numéro : 10 chiffres attendus, par exemple 0692 12 34 56.'
      if ((v.options || []).includes('delivery') && v.deliveryAddress.trim().length < 8)
        e.deliveryAddress = 'Indiquez l’adresse où livrer la voiture (nom de l’hôtel ou rue, et commune).'
      if (v.payment !== 'agency') e.payment = 'Choisissez « Payer à la prise en charge ».'
      if (!v.terms) e.terms = 'Cochez la case pour accepter les conditions générales de location.'
      return e
    },
  })
  const { values } = form
  const hasDraft = Boolean(values.lastName || values.firstName || values.email || values.phone)
  const chosen = OPTIONS.filter((o) => (values.options || []).includes(o.id))
  const total = car ? car.price * days + optionsTotal(values.options, days) : 0
  const toggleOption = (id, on) =>
    form.setValue('options', on ? [...new Set([...(values.options || []), id])] : (values.options || []).filter((x) => x !== id))

  if (search.vehicleId && !ready) return <ReservationSkeleton />

  // ---------- Confirmation ----------
  if (confirmed && !car) {
    return (
      <main className="page-simple narrow">
        <Progress steps={[{ label: 'Véhicule', done: true }, { label: 'Coordonnées', done: true }, { label: 'Paiement', done: true }, { label: 'Confirmation', done: true }]} />
        <div className="panel confirmation" role="status">
          <h1>✓ {DEMO ? 'Réservation simulée' : 'Demande de réservation envoyée'}</h1>
          <p>
            {DEMO ? (
              <>
                Merci {confirmed.firstName} ! C’est une démonstration : <strong>aucune voiture n’est réservée</strong> et vos
                informations n’ont pas été enregistrées. Référence d’exemple : <strong>{confirmed.reference}</strong>.
              </>
            ) : (
              <>
                Merci {confirmed.firstName} ! Votre demande <strong>{confirmed.reference}</strong> est bien enregistrée.
              </>
            )}
          </p>
          <ul className="recap-list">
            <li>
              <span>Véhicule</span> <strong>{confirmed.car}</strong>
            </li>
            <li>
              <span>Lieu</span> <strong>{confirmed.city}</strong>
            </li>
            <li>
              <span>Départ</span> <strong>{confirmed.start}</strong>
            </li>
            <li>
              <span>Retour</span> <strong>{confirmed.end}</strong>
            </li>
            <li>
              <span>À payer à la prise en charge</span> <strong>{confirmed.total} €</strong>
            </li>
          </ul>
          {confirmed.emailSent && (
            <p>
              Un récapitulatif vient de partir à <strong>{confirmed.email}</strong>. Pensez à regarder dans les indésirables.
            </p>
          )}
          <h2 className="h-small">{DEMO ? 'Avec un vrai loueur, la suite serait' : 'Et maintenant ?'}</h2>
          <ol className="next-steps">
            <li>{DEMO ? 'L’agence vérifie' : 'Nous vérifions'} la disponibilité du véhicule.</li>
            <li>{DEMO ? 'Un e-mail vous confirme la réservation.' : `Nous revenons vers vous à ${confirmed.email} pour confirmer. Gardez votre référence.`}</li>
            <li>Le jour J, venez avec votre permis et votre carte bancaire.</li>
          </ol>
          <div className="actions">
            {confirmed.startDate && (
              <button type="button" className="btn btn-primary" onClick={() => downloadIcs(confirmed)}>
                Ajouter à mon agenda
              </button>
            )}
            <Link className="btn btn-secondary" to="/vehicules" onClick={() => setConfirmed(null)}>
              Faire une autre réservation
            </Link>
            <Link className="btn btn-link" to="/faq">
              Préparer la remise des clés
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // ---------- Page vide utile : aucun véhicule choisi ----------
  if (!car) {
    return (
      <main className="page-simple narrow">
        <h1>Réservation</h1>
        <div className="empty-state">
          <h2>Vous n’avez pas encore choisi de véhicule</h2>
          <p className="muted">Choisissez une voiture, puis cliquez sur « Réserver ce véhicule » : vous reviendrez ici pour finaliser.</p>
          <div className="actions">
            <Link className="btn btn-primary" to="/vehicules">
              Choisir un véhicule
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const steps = [
    { label: 'Véhicule', done: searchValid },
    { label: 'Coordonnées', done: !form.errors.lastName && !form.errors.firstName && !form.errors.email && !form.errors.phone },
    { label: 'Paiement', done: !form.errors.payment && !form.errors.terms },
    { label: 'Confirmation', done: false },
  ]

  const missing = [...(searchValid ? [] : ['Votre location']), ...form.missingLabels]
  const canSubmit = searchValid && form.isValid

  const onSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    if (!searchValid) {
      document.getElementById('resa-city')?.focus()
      return
    }
    if (!form.isValid) {
      form.revealErrors()
      return
    }
    setSending(true)
    setSendError('')
    let result
    try {
      result = await api('reservations', {
        method: 'POST',
        body: {
          carId: car.id,
          city: search.city,
          startDate: search.startDate,
          startTime: search.startTime,
          endDate: search.endDate,
          endTime: search.endTime,
          lastName: values.lastName,
          firstName: values.firstName,
          email: values.email,
          phone: values.phone,
          options: values.options || [],
          deliveryAddress: values.deliveryAddress,
          terms: values.terms,
          termsVersion: CGL_VERSION,
        },
      })
    } catch (err) {
      setSending(false)
      setSendError(
        err.code === 'store_not_configured'
          ? 'La réservation en ligne est momentanément indisponible. Vos informations sont gardées : réessayez plus tard ou contactez-nous.'
          : `${err.message} Vos informations sont gardées.`,
      )
      return
    }
    setSending(false)
    setConfirmed({
      reference: result.reference,
      firstName: values.firstName,
      email: values.email,
      car: car.name,
      city: search.city,
      start: formatDateTime(search.startDate, search.startTime),
      end: formatDateTime(search.endDate, search.endTime),
      total: result.total,
      emailSent: Boolean(result.emailSent),
      // Dates brutes, pour le fichier agenda.
      startDate: search.startDate,
      startTime: search.startTime,
      endDate: search.endDate,
      endTime: search.endTime,
    })
    form.reset()
    update({ vehicleId: '' })
    window.scrollTo(0, 0)
  }

  const clear = () => {
    setUndo(values)
    form.reset()
  }

  return (
    <main className="page-simple">
      <h1>Finaliser la réservation</h1>
      <Progress steps={steps} />

      <div className="checkout">
        <form onSubmit={onSubmit} noValidate className="panel">
          <p className="muted">
            Champs obligatoires, sauf mention « facultatif ».{' '}
            <span className="saved-note">✓ Vos réponses sont gardées sur cet appareil.</span>
          </p>

          {!searchValid && (
            <fieldset>
              <legend>Votre location</legend>
              <SearchForm variant="compact" idPrefix="resa-" submitLabel="Valider" />
            </fieldset>
          )}

          <fieldset>
            <legend>Coordonnées</legend>
            <div className="booking-grid">
              <Field {...FIELDS.lastName} error={form.errorFor('lastName')}>
                <input autoComplete="family-name" {...form.field('lastName')} />
              </Field>
              <Field {...FIELDS.firstName} error={form.errorFor('firstName')}>
                <input autoComplete="given-name" {...form.field('firstName')} />
              </Field>
              <Field {...FIELDS.email} error={form.errorFor('email')}>
                <input type="email" inputMode="email" autoComplete="email" {...form.field('email')} />
              </Field>
              <Field {...FIELDS.phone} optional error={form.errorFor('phone')}>
                <input type="tel" inputMode="tel" autoComplete="tel" {...form.field('phone')} />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>
              Options <span className="optional">(facultatif)</span>
            </legend>
            <div className="option-list">
              {OPTIONS.map((o) => {
                const on = (values.options || []).includes(o.id)
                return (
                  <label key={o.id} className={`option-item ${on ? 'selected' : ''}`}>
                    <input type="checkbox" checked={on} onChange={(e) => toggleOption(o.id, e.target.checked)} />
                    <span>
                      <strong>{o.label}</strong>
                      {o.hint && <small>{o.hint}</small>}
                    </span>
                    <span className="option-price">
                      {optionLabel(o)}
                      {on && searchValid && o.per === 'day' && <small>{optionPrice(o, days)} € pour {days} j</small>}
                    </span>
                  </label>
                )
              })}
            </div>
            {(values.options || []).includes('delivery') && (
              <Field {...FIELDS.deliveryAddress} error={form.errorFor('deliveryAddress')}>
                <input autoComplete="street-address" {...form.field('deliveryAddress')} />
              </Field>
            )}
          </fieldset>

          <fieldset>
            <legend>Paiement</legend>
            <div className="pay-options" role="radiogroup" aria-label="Mode de paiement">
              <label className={`pay-option ${values.payment === 'agency' ? 'selected' : ''}`}>
                <input type="radio" id="pay-agency" name="payment" value="agency" checked={values.payment === 'agency'} onChange={() => form.setValue('payment', 'agency')} />
                <span>
                  <strong>Payer à la prise en charge</strong>
                  <small>Par carte bancaire, en agence, quand vous récupérez le véhicule.</small>
                </span>
              </label>
              <label className="pay-option disabled" aria-disabled="true">
                <input type="radio" name="payment" value="online" disabled aria-describedby="pay-online-reason" />
                <span>
                  <strong>Payer en ligne</strong>
                  <small id="pay-online-reason">Indisponible pour le moment : le paiement en ligne sécurisé arrive bientôt.</small>
                </span>
              </label>
            </div>

            <div className={`checkbox ${form.errorFor('terms') ? 'has-error' : ''}`}>
              <input
                type="checkbox"
                id="terms"
                checked={values.terms}
                aria-invalid={form.errorFor('terms') ? true : undefined}
                aria-describedby={form.errorFor('terms') ? 'terms-error' : undefined}
                onChange={(e) => {
                  form.setValue('terms', e.target.checked)
                  form.touch('terms')
                }}
              />
              <label htmlFor="terms">
                J’accepte les <Link to="/conditions-generales">conditions générales de location</Link>.
              </label>
            </div>
            {form.errorFor('terms') && (
              <p className="field-error" id="terms-error" role="alert">
                ⚠ {form.errorFor('terms')}
              </p>
            )}
          </fieldset>

          {car && searchValid && taken.has(car.id) && (
            <p className="form-alert" role="alert">
              ⚠ Ce véhicule est déjà loué à ces dates. <Link to={`/vehicules/${car.id}`}>Changer les dates</Link> ou{' '}
              <Link to="/vehicules">choisir un autre véhicule</Link>.
            </p>
          )}
          {sendError && (
            <p className="form-alert" role="alert">
              ⚠ {sendError}
            </p>
          )}
          {DEMO && (
            <p className="demo-note">
              Site de démonstration : l’envoi simule une réservation. Aucune voiture n’est louée, rien n’est enregistré et aucun
              e-mail ne part.
            </p>
          )}
          <p className="form-notice">
            Location à date fixe : pas de droit de rétractation (art. L221-28 du Code de la consommation). Annulation sans
            frais jusqu’à 48 h avant le départ, voir les <Link to="/conditions-generales">conditions</Link>.{' '}
            {!DEMO && 'Vos informations servent uniquement à traiter votre réservation : '}
            {DEMO ? 'Voir' : 'voir'} notre{' '}
            <Link to="/confidentialite">politique de confidentialité</Link>.
          </p>
          <SubmitButton id="resa-submit" isValid={canSubmit} missing={missing} busy={sending}>
            {sending ? 'Envoi en cours…' : DEMO ? 'Simuler la réservation' : 'Envoyer ma demande de réservation'}
          </SubmitButton>

          {hasDraft && (
            <DangerZone>
              <button type="button" className="btn btn-danger-link" onClick={clear}>
                Effacer mes informations
              </button>
            </DangerZone>
          )}
        </form>

        <aside className="panel recap" aria-labelledby="recap-title">
          <Photo src={car.image} widths={[384, 640]} sizes="320px" />
          <h2 id="recap-title">{car.name}</h2>
          {searchValid ? (
            <ul className="recap-list">
              <li>
                <span>Lieu</span> <strong>{search.city}</strong>
              </li>
              <li>
                <span>Départ</span> <strong>{formatDateTime(search.startDate, search.startTime)}</strong>
              </li>
              <li>
                <span>Retour</span> <strong>{formatDateTime(search.endDate, search.endTime)}</strong>
              </li>
              <li>
                <span>
                  {days} jour{days > 1 ? 's' : ''} × {car.price} €
                </span>{' '}
                <strong>{car.price * days} €</strong>
              </li>
              {chosen.map((o) => (
                <li key={o.id}>
                  <span>{o.label}</span> <strong>{optionPrice(o, days)} €</strong>
                </li>
              ))}
              <li className="recap-total">
                <span>Total à payer (TTC)</span> <strong>{total} €</strong>
              </li>
            </ul>
          ) : (
            <p className="muted">Complétez « Votre location » pour voir le total.</p>
          )}
          <Link className="btn btn-link" to={`/vehicules/${car.id}`}>
            Modifier le véhicule ou les dates
          </Link>
        </aside>
      </div>

      <UndoToast
        message={undo ? 'Vos informations ont été effacées.' : ''}
        onUndo={() => {
          form.setValues(undo)
          setUndo(null)
        }}
        onClose={() => setUndo(null)}
      />
    </main>
  )
}
