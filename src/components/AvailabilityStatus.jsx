/** Dit où en est la vérification des disponibilités : en cours, faite ou impossible. */
export default function AvailabilityStatus({ status, onRetry, readyText = '' }) {
  if (status === 'idle') return null
  return (
    <div className={`avail avail--${status}`} role="status">
      {status === 'loading' && (
        <>
          <span className="avail-spinner" aria-hidden="true" />
          Vérification des disponibilités…
        </>
      )}
      {status === 'ready' && readyText}
      {status === 'error' && (
        <>
          <span>⚠ Disponibilités non vérifiées. Vous pouvez continuer : nous vérifierons à l’envoi de votre demande.</span>
          <button type="button" className="btn btn-link" onClick={onRetry}>
            Réessayer
          </button>
        </>
      )}
    </div>
  )
}
