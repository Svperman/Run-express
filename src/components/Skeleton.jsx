// Squelettes : même place et même taille que le vrai contenu, pour que rien ne saute à l'arrivée des données.
// Les blocs gris sont masqués aux lecteurs d'écran, qui entendent seulement « Chargement… ».

const Bone = ({ w = '100%', h = 16, r, className = '' }) => (
  <span className={`skeleton ${className}`} style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />
)

const Loading = ({ children }) => (
  <span className="visually-hidden" role="status">
    {children}
  </span>
)

/** Liste des véhicules (/vehicules). */
export function VehicleListSkeleton({ count = 3 }) {
  return (
    <>
      <Loading>Chargement des véhicules…</Loading>
      <ul className="vehicle-list" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="vehicle-row vehicle-row--skeleton">
            <Bone className="skeleton-photo" />
            <div className="vehicle-row-info skeleton-stack">
              <Bone w="55%" h={24} />
              <Bone w="40%" />
              <Bone w="85%" h={18} />
            </div>
            <div className="vehicle-row-price">
              <Bone w={110} h={28} />
              <Bone w={130} />
              <Bone className="skeleton-btn" h={44} r={9} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Fiche véhicule (/vehicules/:id). */
export function VehicleDetailSkeleton() {
  return (
    <div className="split">
      <Loading>Chargement du véhicule…</Loading>
      <div className="split-media" aria-hidden="true">
        <Bone h="100%" r={0} />
      </div>
      <div className="split-content skeleton-stack" aria-hidden="true">
        <Bone w="45%" />
        <Bone w="75%" h={44} />
        <Bone w={150} h={32} />
        <Bone />
        <Bone />
        <Bone w="60%" />
        <div className="skeleton-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <Bone key={i} h={64} r={12} />
          ))}
        </div>
        <Bone h={220} r={18} />
      </div>
    </div>
  )
}

/** Petite liste avec vignettes (accueil). */
export function MiniCarsSkeleton({ count = 3 }) {
  return (
    <>
      <Loading>Chargement des véhicules…</Loading>
      <ul aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="skeleton-mini">
            <Bone w={76} h={50} r={8} />
            <div className="skeleton-stack">
              <Bone w="50%" />
              <Bone w="70%" h={13} />
              <Bone w="80%" h={16} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Cartes véhicules des pages « Location à … ». */
export function LocationCarsSkeleton({ count = 3 }) {
  return (
    <>
      <Loading>Chargement des véhicules…</Loading>
      <ul className="location-cars" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="squircle">
            <Bone h={160} r={0} />
            <div className="skeleton-stack">
              <Bone w="55%" h={20} />
              <Bone w="75%" h={14} />
              <Bone w="85%" />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Page de réservation. */
export function ReservationSkeleton() {
  return (
    <main className="page-simple">
      <h1>Finaliser la réservation</h1>
      <Loading>Chargement de votre réservation…</Loading>
      <Bone h={46} r={10} />
      <div className="checkout" aria-hidden="true">
        <div className="panel skeleton-stack">
          <Bone w="35%" h={20} />
          <Bone h={48} r={9} />
          <Bone h={48} r={9} />
          <Bone h={48} r={9} />
          <Bone h={48} r={9} />
        </div>
        <div className="panel recap">
          <Bone h={160} r={12} />
          <Bone w="60%" h={24} />
          <Bone />
          <Bone />
          <Bone />
        </div>
      </div>
    </main>
  )
}
