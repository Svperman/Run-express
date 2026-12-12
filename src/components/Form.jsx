import { useTimeout } from '../hooks.js'

/** Champ : nom au-dessus, aide éventuelle, puis le champ, puis l'erreur qui explique comment corriger. */
export function Field({ id, label, hint, error, optional, className = '', children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="optional"> (facultatif)</span>}
      </label>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          <span aria-hidden="true">⚠ </span>
          {error}
        </p>
      )}
    </div>
  )
}

const listFr = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`

/**
 * Bouton principal. S'il n'est pas encore utilisable, il est grisé ET on explique pourquoi.
 * Il reste cliquable : un clic montre les champs à compléter.
 */
export function SubmitButton({ id, children, isValid, missing, busy = false }) {
  const reasonId = `${id}-reason`
  if (busy) isValid = false
  return (
    <div className="submit-row">
      <button
        id={id}
        type="submit"
        className="btn btn-primary"
        aria-disabled={!isValid}
        aria-describedby={!isValid ? reasonId : undefined}
      >
        {children}
      </button>
      {!isValid && (
        <p className="disabled-reason" id={reasonId} aria-live="polite">
          {busy ? 'Envoi en cours, patientez quelques secondes.' : <>Bouton inactif : complétez ou corrigez {listFr(missing.map((m) => `«\u00a0${m}\u00a0»`))}.</>}
        </p>
      )}
    </div>
  )
}

/** Zone séparée pour les actions qui suppriment quelque chose. */
export function DangerZone({ children }) {
  return <div className="danger-zone">{children}</div>
}

/** Message temporaire avec possibilité d'annuler (après une suppression). */
export function UndoToast({ message, onUndo, onClose }) {
  useTimeout(onClose, 8000, Boolean(message))
  if (!message) return null
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      {onUndo && (
        <button type="button" className="btn btn-link light" onClick={onUndo}>
          Annuler
        </button>
      )}
      <button type="button" className="toast-close" aria-label="Fermer le message" onClick={onClose}>
        ✕
      </button>
    </div>
  )
}

/** Barre de progression d'un formulaire en plusieurs étapes. */
export function Progress({ steps }) {
  const current = steps.findIndex((s) => !s.done)
  return (
    <ol className="progress" aria-label="Progression de la réservation">
      {steps.map((s, i) => {
        const state = s.done ? 'done' : i === current ? 'current' : 'todo'
        return (
          <li key={s.label} className={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="progress-dot" aria-hidden="true">
              {s.done ? '✓' : i + 1}
            </span>
            <span>
              {s.label}
              <span className="visually-hidden">
                {state === 'done' ? ' (terminé)' : state === 'current' ? ' (en cours)' : ' (à faire)'}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
