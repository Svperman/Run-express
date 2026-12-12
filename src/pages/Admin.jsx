import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Car, Euro, Inbox, LayoutDashboard, LogOut, Mail, Phone } from 'lucide-react'
import { api } from '../api.js'
import { CATEGORY_LABELS, withImage } from '../data.js'
import { usePersistentState } from '../hooks.js'
import { formatDate, usePageTitle } from '../utils.js'
import { Field, UndoToast } from '../components/Form.jsx'
import Logo from '../components/Logo.jsx'

const STATUS = {
  pending: { label: 'À confirmer', className: 'st-pending' },
  confirmed: { label: 'Confirmée', className: 'st-confirmed' },
  cancelled: { label: 'Annulée', className: 'st-cancelled' },
}
const FUELS = ['Essence', 'Diesel', 'Hybride', 'Électrique']
const euro = (n) => `${Number(n || 0).toLocaleString('fr-FR')} €`
const when = (date, time) => `${formatDate(date)} à ${String(time).replace(':', '\u00a0h\u00a0')}`
const dateTime = (iso) =>
  new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`

/* =========================================================
   Page d'administration (/admin) : connexion, puis 4 onglets.
   ========================================================= */
export default function Admin() {
  usePageTitle('Administration')
  const [session, setSession] = useState(null)
  const [error, setError] = useState('')

  const check = useCallback(() => {
    setError('')
    api('admin?action=session')
      .then(setSession)
      .catch((e) => setError(e.message))
  }, [])
  useEffect(check, [check])

  // Pas d'indexation par les moteurs de recherche.
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  let content
  if (error)
    content = (
      <div className="panel admin-narrow">
        <h1>Administration</h1>
        <p className="form-alert" role="alert">⚠ {error}</p>
        <button type="button" className="btn btn-primary" onClick={check}>
          Réessayer
        </button>
      </div>
    )
  else if (!session) content = <p className="admin-loading">Chargement…</p>
  else if (!session.storeConfigured || !session.passwordConfigured) content = <SetupNeeded session={session} />
  else if (!session.admin) content = <Login onDone={check} />
  else content = <Dashboard onLogout={() => setSession({ ...session, admin: false })} />

  return (
    <div className="admin">
      <header className="admin-top">
        <Link to="/" className="logo admin-brand" aria-label="Run Express, retour au site">
          <Logo />
        </Link>
        <span className="admin-badge">Administration</span>
        <Link className="admin-site-link" to="/">
          Voir le site
        </Link>
      </header>
      {content}
    </div>
  )
}

/* ---------- Configuration manquante ---------- */
function SetupNeeded({ session }) {
  return (
    <main className="panel admin-narrow">
      <h1>Encore une étape avant d’utiliser l’administration</h1>
      <p className="muted">Ces réglages se font une seule fois, dans Vercel (projet run-express).</p>
      <ol className="setup-steps">
        <li className={session.storeConfigured ? 'done' : ''}>
          <strong>Base de données</strong>{' '}
          {session.storeConfigured ? (
            '✓ configurée'
          ) : (
            <>: onglet « Storage », puis « Create Database », choisissez « Upstash for Redis » (offre gratuite) et reliez-la au projet.</>
          )}
        </li>
        <li className={session.passwordConfigured ? 'done' : ''}>
          <strong>Mot de passe</strong>{' '}
          {session.passwordConfigured ? (
            '✓ défini'
          ) : (
            <>: « Settings », « Environment Variables », ajoutez <code>ADMIN_PASSWORD</code> avec un mot de passe d’au moins 10 caractères.</>
          )}
        </li>
        <li>
          <strong>Redéploiement</strong> : onglet « Deployments », menu « … » du dernier déploiement, « Redeploy ».
        </li>
      </ol>
    </main>
  )
}

/* ---------- Connexion ---------- */
function Login({ onDone }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (!password) {
      setError('Saisissez le mot de passe administrateur.')
      document.getElementById('admin-password')?.focus()
      return
    }
    setBusy(true)
    setError('')
    try {
      await api('admin?action=login', { method: 'POST', body: { password } })
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
      document.getElementById('admin-password')?.select()
    }
  }

  return (
    <main className="panel admin-narrow admin-login">
      <h1>Connexion</h1>
      <p className="muted">Espace réservé à l’équipe Run Express.</p>
      <form onSubmit={submit} noValidate>
        <Field id="admin-password" label="Mot de passe administrateur" error={error}>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'admin-password-error' : undefined}
          />
        </Field>
        <button type="submit" className="btn btn-primary btn-block" aria-disabled={busy}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </main>
  )
}

/* ---------- Tableau de bord + onglets ---------- */
function Dashboard({ onLogout }) {
  const [tab, setTab] = usePersistentState('runexpress:admin-tab', 'overview')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToastState] = useState(null)
  // Un nouveau message remplace l'ancien : l'action différée de l'ancien (e-mail d'annulation) part aussitôt.
  const toastRef = useRef(null)
  const setToast = useCallback((t) => {
    const prev = toastRef.current
    toastRef.current = t
    if (prev && prev !== t) prev.onExpire?.()
    setToastState(t)
  }, [])

  const load = useCallback(() => {
    setError('')
    api('admin?action=data')
      .then(setData)
      .catch((e) => (e.status === 401 ? onLogout() : setError(e.message)))
  }, [onLogout])
  useEffect(load, [load])

  // Toute action renvoyant 401 (session expirée) ramène à la connexion.
  const call = useCallback(
    async (action, body) => {
      try {
        return await api(`admin?action=${action}`, { method: 'POST', body })
      } catch (e) {
        if (e.status === 401) onLogout()
        throw e
      }
    },
    [onLogout],
  )

  const logout = async () => {
    await api('admin?action=logout', { method: 'POST', body: {} }).catch(() => {})
    onLogout()
  }

  const pending = data ? data.reservations.filter((r) => r.status === 'pending').length : 0
  const unread = data ? data.messages.filter((m) => !m.read).length : 0
  const tabs = [
    { id: 'overview', label: 'Tableau de bord', Icon: LayoutDashboard },
    { id: 'reservations', label: 'Réservations', Icon: CalendarCheck, count: pending },
    { id: 'fleet', label: 'Flotte et prix', Icon: Car },
    { id: 'messages', label: 'Messages', Icon: Inbox, count: unread },
  ]

  const setReservation = (r) => setData((d) => ({ ...d, reservations: d.reservations.map((x) => (x.id === r.id ? r : x)) }))
  const setMessages = (fn) => setData((d) => ({ ...d, messages: fn(d.messages) }))

  return (
    <div className="admin-shell">
      <nav className="admin-tabs" aria-label="Sections de l’administration">
        {tabs.map(({ id, label, Icon, count }) => (
          <button key={id} type="button" className={`admin-tab ${tab === id ? 'active' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
            {count > 0 && <span className="admin-count" aria-label={`${count} en attente`}>{count}</span>}
          </button>
        ))}
        <button type="button" className="admin-tab admin-logout" onClick={logout}>
          <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Se déconnecter</span>
        </button>
      </nav>

      <main className="admin-main">
        {error && (
          <div className="form-alert" role="alert">
            ⚠ {error}{' '}
            <button type="button" className="btn btn-link" onClick={load}>
              Réessayer
            </button>
          </div>
        )}
        {!data && !error && <p className="admin-loading">Chargement des données…</p>}
        {data && tab === 'overview' && <Overview data={data} goTo={setTab} />}
        {data && tab === 'reservations' && <Reservations list={data.reservations} call={call} onChange={setReservation} setToast={setToast} />}
        {data && tab === 'fleet' && <Fleet cars={data.cars} call={call} onSaved={(cars) => setData((d) => ({ ...d, cars }))} setToast={setToast} />}
        {data && tab === 'messages' && <Messages list={data.messages} call={call} setMessages={setMessages} setToast={setToast} />}
      </main>

      <UndoToast
        message={toast?.message || ''}
        onUndo={
          toast?.undo &&
          (() => {
            const t = toastRef.current
            toastRef.current = null
            setToastState(null)
            t?.undo()
          })
        }
        onClose={() => setToast(null)}
      />
    </div>
  )
}

/* ---------- Tableau de bord ---------- */
function Overview({ data, goTo }) {
  const today = new Date().toISOString().slice(0, 10)
  const month = today.slice(0, 7)
  const active = data.reservations.filter((r) => r.status !== 'cancelled')
  const thisMonth = active.filter((r) => r.startDate.startsWith(month))
  const confirmedRevenue = thisMonth.filter((r) => r.status === 'confirmed').reduce((s, r) => s + r.total, 0)
  const pendingRevenue = thisMonth.filter((r) => r.status === 'pending').reduce((s, r) => s + r.total, 0)
  const pending = active.filter((r) => r.status === 'pending').length
  const unread = data.messages.filter((m) => !m.read).length
  const available = data.cars.filter((c) => c.available !== false).length
  const upcoming = active
    .filter((r) => r.startDate >= today)
    .sort((a, b) => (a.startDate + a.startTime < b.startDate + b.startTime ? -1 : 1))
    .slice(0, 5)
  const monthName = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  return (
    <>
      <h1 className="admin-title">Tableau de bord</h1>
      <div className="admin-stats">
        <button type="button" className="stat-card" onClick={() => goTo('reservations')}>
          <CalendarCheck size={22} strokeWidth={1.75} aria-hidden="true" />
          <strong>{pending}</strong>
          <span>{pending > 1 ? 'réservations à confirmer' : 'réservation à confirmer'}</span>
        </button>
        <div className="stat-card">
          <Euro size={22} strokeWidth={1.75} aria-hidden="true" />
          <strong>{euro(confirmedRevenue)}</strong>
          <span>
            confirmés en {monthName}
            {pendingRevenue > 0 && ` · ${euro(pendingRevenue)} en attente`}
          </span>
        </div>
        <button type="button" className="stat-card" onClick={() => goTo('messages')}>
          <Mail size={22} strokeWidth={1.75} aria-hidden="true" />
          <strong>{unread}</strong>
          <span>{unread > 1 ? 'messages non lus' : 'message non lu'}</span>
        </button>
        <button type="button" className="stat-card" onClick={() => goTo('fleet')}>
          <Car size={22} strokeWidth={1.75} aria-hidden="true" />
          <strong>
            {available} / {data.cars.length}
          </strong>
          <span>véhicules disponibles</span>
        </button>
      </div>

      {!data.email?.client && (
        <section className="panel admin-notice" aria-labelledby="mail-title">
          <h2 id="mail-title" className="h-small">
            E-mails automatiques : {data.email?.owner ? 'alertes activées, e-mails clients désactivés' : 'désactivés'}
          </h2>
          <p className="muted">
            {data.email?.owner
              ? 'Vous recevez les alertes. Pour écrire aussi aux clients (confirmation, annulation), vérifiez votre nom de domaine dans Resend puis ajoutez la variable EMAIL_FROM dans Vercel.'
              : 'Pour être prévenu de chaque réservation et écrire aux clients : créez un compte gratuit sur resend.com, puis ajoutez RESEND_API_KEY et OWNER_EMAIL dans Vercel (Settings, Environment Variables) et redéployez.'}
          </p>
        </section>
      )}

      <section className="panel" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="h-small">
          Prochains départs
        </h2>
        {upcoming.length ? (
          <ul className="upcoming">
            {upcoming.map((r) => (
              <li key={r.id}>
                <span className="upcoming-date">{when(r.startDate, r.startTime)}</span>
                <span>
                  <strong>
                    {r.firstName} {r.lastName}
                  </strong>{' '}
                  · {r.carName} · {r.city}
                </span>
                <span className={`status ${STATUS[r.status].className}`}>{STATUS[r.status].label}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            Aucun départ prévu. Les demandes envoyées depuis la page Réservation du site apparaîtront ici et dans l’onglet « Réservations ».
          </p>
        )}
      </section>
    </>
  )
}

/* ---------- Réservations ---------- */
function Reservations({ list, call, onChange, setToast }) {
  const [filter, setFilter] = usePersistentState('runexpress:admin-resa-filter', 'pending')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  const counts = useMemo(() => {
    const c = { all: list.length, pending: 0, confirmed: 0, cancelled: 0 }
    list.forEach((r) => c[r.status]++)
    return c
  }, [list])
  const q = query.trim().toLowerCase()
  const shown = list.filter(
    (r) =>
      (filter === 'all' || r.status === filter) &&
      (!q || [r.id, r.firstName, r.lastName, r.email, r.phone, r.carName, r.city].join(' ').toLowerCase().includes(q)),
  )

  const setStatus = async (r, status, { undoable = false } = {}) => {
    setBusyId(r.id)
    setError('')
    try {
      // L'e-mail d'annulation part seulement à la fin du délai « Annuler » (8 s).
      const res = await call('reservation-status', { id: r.id, status, notify: !undoable })
      onChange(res.reservation)
      const mail = res.clientEmails ? (res.emailSent ? ` E-mail envoyé à ${r.email}.` : ' L’e-mail au client n’a pas pu partir.') : ''
      if (undoable)
        setToast({
          message: `Réservation ${r.id} annulée.${res.clientEmails ? ' Le client sera prévenu par e-mail.' : ''}`,
          undo: async () => {
            setToast(null)
            const back = await call('reservation-status', { id: r.id, status: r.status, notify: false }).catch(() => null)
            if (back) onChange(back.reservation)
          },
          onExpire: () => call('reservation-notify', { id: r.id }).catch(() => {}),
        })
      else if (status === 'confirmed') setToast({ message: `Réservation ${r.id} confirmée.${mail}` })
    } catch (e) {
      setError(`${r.id} : ${e.message}`)
    } finally {
      setBusyId('')
    }
  }

  const chips = [
    ['pending', 'À confirmer'],
    ['confirmed', 'Confirmées'],
    ['cancelled', 'Annulées'],
    ['all', 'Toutes'],
  ]

  return (
    <>
      <h1 className="admin-title">Réservations</h1>
      <div className="admin-toolbar">
        <div className="chips" role="group" aria-label="Filtrer par statut">
          {chips.map(([id, label]) => (
            <button key={id} type="button" className={`chip ${filter === id ? 'active' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} ({counts[id]})
            </button>
          ))}
        </div>
        <div className="field admin-search">
          <label htmlFor="resa-search">Rechercher</label>
          <input id="resa-search" type="search" placeholder="Nom, e-mail, référence…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      {error && (
        <p className="form-alert" role="alert">
          ⚠ {error}
        </p>
      )}

      {shown.length ? (
        <ul className="admin-list">
          {shown.map((r) => (
            <li key={r.id} className="panel resa-card">
              <div className="resa-head">
                <strong className="resa-ref">{r.id}</strong>
                <span className={`status ${STATUS[r.status].className}`}>{STATUS[r.status].label}</span>
                <span className="muted small">Demande du {dateTime(r.createdAt)}</span>
              </div>
              <div className="resa-body">
                <div>
                  <h3>
                    {r.firstName} {r.lastName}
                  </h3>
                  <p>
                    <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Votre réservation ${r.id}`)}`}>
                      <Mail size={15} strokeWidth={1.75} aria-hidden="true" /> {r.email}
                    </a>
                  </p>
                  {r.phone && (
                    <p>
                      <a href={`tel:${r.phone.replace(/\s/g, '')}`}>
                        <Phone size={15} strokeWidth={1.75} aria-hidden="true" /> {r.phone}
                      </a>
                    </p>
                  )}
                </div>
                <dl className="resa-details">
                  <div>
                    <dt>Véhicule</dt>
                    <dd>{r.carName}</dd>
                  </div>
                  <div>
                    <dt>Lieu</dt>
                    <dd>{r.city}</dd>
                  </div>
                  <div>
                    <dt>Départ</dt>
                    <dd>{when(r.startDate, r.startTime)}</dd>
                  </div>
                  <div>
                    <dt>Retour</dt>
                    <dd>{when(r.endDate, r.endTime)}</dd>
                  </div>
                  {r.options?.length > 0 && (
                    <div>
                      <dt>Options</dt>
                      <dd>
                        {r.options.map((o) => `${o.label} (${euro(o.price)})`).join(', ')}
                        {r.deliveryAddress && <span className="muted small"> — livraison : {r.deliveryAddress}</span>}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Total</dt>
                    <dd>
                      {euro(r.total)}{' '}
                      <span className="muted small">
                        ({plural(r.days, 'jour')} × {euro(r.price)}{r.options?.length ? ' + options' : ''})
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="resa-actions">
                {r.status === 'pending' && (
                  <button type="button" className="btn btn-primary" aria-disabled={busyId === r.id} onClick={() => busyId !== r.id && setStatus(r, 'confirmed')}>
                    Confirmer la réservation
                  </button>
                )}
                {r.status === 'cancelled' && (
                  <button type="button" className="btn btn-secondary" aria-disabled={busyId === r.id} onClick={() => busyId !== r.id && setStatus(r, 'pending')}>
                    Remettre « À confirmer »
                  </button>
                )}
                {r.status !== 'cancelled' && (
                  <button type="button" className="btn btn-danger-link resa-cancel" onClick={() => busyId !== r.id && setStatus(r, 'cancelled', { undoable: true })}>
                    Annuler la réservation
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <h2>{list.length ? 'Aucune réservation dans ce filtre' : 'Aucune réservation pour le moment'}</h2>
          <p className="muted">
            {list.length
              ? 'Essayez « Toutes » ou effacez la recherche.'
              : 'Les demandes envoyées depuis la page Réservation du site arriveront ici, avec le statut « À confirmer ».'}
          </p>
          {list.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setFilter('all')
                setQuery('')
              }}
            >
              Afficher toutes les réservations
            </button>
          )}
        </div>
      )}
    </>
  )
}

/* ---------- Flotte et prix ---------- */
const NEW_CAR = {
  id: '',
  name: '',
  category: 'citadine',
  gearbox: 'manual',
  price: 45,
  quantity: 1,
  available: true,
  description: '',
  specs: { seats: 5, doors: 5, bags: 2, fuel: 'Essence', ac: true },
  extras: [],
  imageUrl: '',
}

function Fleet({ cars, call, onSaved, setToast }) {
  const [draft, setDraft] = useState(cars)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const [openId, setOpenId] = useState(null)
  const changed = JSON.stringify(draft) !== JSON.stringify(cars)

  const update = (i, patch) => {
    setSaved(false)
    setDraft((d) => d.map((c, j) => (j === i ? { ...c, ...patch } : c)))
  }
  const updateSpec = (i, patch) => update(i, { specs: { ...draft[i].specs, ...patch } })

  const add = () => {
    const key = `new-${Date.now()}`
    setSaved(false)
    setDraft((d) => [...d, { ...NEW_CAR, _key: key }])
    setOpenId(key)
    setTimeout(() => document.getElementById(`car-name-${key}`)?.focus(), 50)
  }
  const remove = (i) => {
    const removed = draft[i]
    setSaved(false)
    setDraft((d) => d.filter((_, j) => j !== i))
    setToast({
      message: `« ${removed.name || 'Nouveau véhicule'} » retiré. Pensez à enregistrer.`,
      undo: () => {
        setDraft((d) => [...d.slice(0, i), removed, ...d.slice(i)])
        setToast(null)
      },
    })
  }

  const save = async () => {
    if (!changed || saving) return
    setSaving(true)
    setError(null)
    try {
      const { cars: clean } = await call('fleet', { cars: draft.map(({ _key, ...c }) => c) })
      onSaved(clean)
      setDraft(clean)
      setSaved(true)
    } catch (e) {
      setError({ message: e.message, index: e.index })
      if (typeof e.index === 'number') {
        const c = draft[e.index]
        setOpenId(c._key || c.id)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-title-row">
        <h1 className="admin-title">Flotte et prix</h1>
        <button type="button" className="btn btn-secondary" onClick={add}>
          + Ajouter un véhicule
        </button>
      </div>
      <p className="muted">Modifiez puis cliquez sur « Enregistrer » : le site affiche aussitôt les nouveaux prix et disponibilités.</p>

      <ul className="admin-list">
        {draft.map((c, i) => {
          const key = c._key || c.id
          const img = c.imageUrl || c.file ? withImage(c).image : ''
          const open = openId === key
          return (
            <li key={key} className={`panel fleet-card ${c.available === false ? 'is-off' : ''} ${error?.index === i ? 'has-error' : ''}`}>
              <div className="fleet-row">
                {img ? <img src={img} alt="" /> : <span className="fleet-noimg">Photo</span>}
                <div className="fleet-name">
                  <strong>{c.name || 'Nouveau véhicule'}</strong>
                  <span className="muted small">{CATEGORY_LABELS[c.category]}</span>
                </div>
                <div className="field fleet-price">
                  <label htmlFor={`car-price-${key}`}>Prix / jour (€)</label>
                  <input id={`car-price-${key}`} type="number" min="1" max="2000" step="1" inputMode="numeric" value={c.price} onChange={(e) => update(i, { price: e.target.value === '' ? '' : Number(e.target.value) })} />
                </div>
                <label className="switch">
                  <input type="checkbox" checked={c.available !== false} onChange={(e) => update(i, { available: e.target.checked })} />
                  <span>{c.available !== false ? 'Disponible' : 'Indisponible'}</span>
                </label>
                <button type="button" className="btn btn-link" aria-expanded={open} onClick={() => setOpenId(open ? null : key)}>
                  {open ? 'Fermer' : 'Modifier les détails'}
                </button>
              </div>

              {open && (
                <div className="fleet-details">
                  <div className="fleet-grid">
                    <Field id={`car-name-${key}`} label="Nom du véhicule">
                      <input id={`car-name-${key}`} value={c.name} onChange={(e) => update(i, { name: e.target.value })} />
                    </Field>
                    <Field id={`car-cat-${key}`} label="Catégorie">
                      <select id={`car-cat-${key}`} value={c.category} onChange={(e) => update(i, { category: e.target.value })}>
                        {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field id={`car-gear-${key}`} label="Boîte de vitesses">
                      <select id={`car-gear-${key}`} value={c.gearbox} onChange={(e) => update(i, { gearbox: e.target.value })}>
                        <option value="manual">Manuelle</option>
                        <option value="automatic">Automatique</option>
                      </select>
                    </Field>
                    <Field id={`car-fuel-${key}`} label="Carburant">
                      <select id={`car-fuel-${key}`} value={c.specs.fuel} onChange={(e) => updateSpec(i, { fuel: e.target.value })}>
                        {FUELS.map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </select>
                    </Field>
                    <Field id={`car-seats-${key}`} label="Places">
                      <input id={`car-seats-${key}`} type="number" min="1" max="9" value={c.specs.seats} onChange={(e) => updateSpec(i, { seats: Number(e.target.value) })} />
                    </Field>
                    <Field id={`car-doors-${key}`} label="Portes">
                      <input id={`car-doors-${key}`} type="number" min="2" max="5" value={c.specs.doors} onChange={(e) => updateSpec(i, { doors: Number(e.target.value) })} />
                    </Field>
                    <Field id={`car-bags-${key}`} label="Valises">
                      <input id={`car-bags-${key}`} type="number" min="0" max="9" value={c.specs.bags} onChange={(e) => updateSpec(i, { bags: Number(e.target.value) })} />
                    </Field>
                    <Field id={`car-qty-${key}`} label="Voitures de ce modèle" hint="Pour savoir combien de locations en même temps.">
                      <input id={`car-qty-${key}`} type="number" min="1" max="50" value={c.quantity ?? 1} onChange={(e) => update(i, { quantity: Number(e.target.value) })} />
                    </Field>
                    <div className="field">
                      <span className="field-label">Climatisation</span>
                      <label className="switch">
                        <input type="checkbox" checked={c.specs.ac} onChange={(e) => updateSpec(i, { ac: e.target.checked })} />
                        <span>{c.specs.ac ? 'Oui' : 'Non'}</span>
                      </label>
                    </div>
                  </div>
                  <Field
                    id={`car-img-${key}`}
                    label="Photo (adresse https://)"
                    hint={c.file && !c.imageUrl ? 'Photo actuelle : Wikimedia Commons. Collez une autre adresse pour la remplacer.' : 'Collez l’adresse d’une photo en ligne.'}
                    optional={Boolean(c.file)}
                  >
                    <input id={`car-img-${key}`} type="url" inputMode="url" placeholder="https://…" value={c.imageUrl || ''} onChange={(e) => update(i, { imageUrl: e.target.value })} />
                  </Field>
                  <Field id={`car-desc-${key}`} label="Description" optional>
                    <textarea id={`car-desc-${key}`} rows={3} maxLength={600} value={c.description} onChange={(e) => update(i, { description: e.target.value })} />
                  </Field>
                  <div className="danger-zone">
                    <button type="button" className="btn btn-danger-link" onClick={() => remove(i)}>
                      Retirer ce véhicule de la flotte
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <div className="save-bar">
        {error && (
          <p className="form-alert" role="alert">
            ⚠ {error.message}
          </p>
        )}
        {saved && !changed && (
          <p className="form-success" role="status">
            ✓ Modifications enregistrées : le site est à jour.
          </p>
        )}
        <div className="submit-row">
          <button type="button" className="btn btn-primary" aria-disabled={!changed || saving} aria-describedby={!changed ? 'fleet-save-reason' : undefined} onClick={save}>
            {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
          </button>
          {!changed && !saved && (
            <p className="disabled-reason" id="fleet-save-reason">
              Bouton inactif : aucune modification à enregistrer.
            </p>
          )}
          {changed && (
            <button
              type="button"
              className="btn btn-link"
              onClick={() => {
                setDraft(cars)
                setError(null)
              }}
            >
              Annuler les modifications
            </button>
          )}
        </div>
      </div>
    </>
  )
}

/* ---------- Messages ---------- */
function Messages({ list, call, setMessages, setToast }) {
  const [filter, setFilter] = usePersistentState('runexpress:admin-msg-filter', 'unread')
  const [error, setError] = useState('')
  const unread = list.filter((m) => !m.read).length
  const shown = filter === 'unread' ? list.filter((m) => !m.read) : list

  const toggleRead = async (m) => {
    setError('')
    try {
      const { message } = await call('message-read', { id: m.id, read: !m.read })
      setMessages((all) => all.map((x) => (x.id === m.id ? message : x)))
    } catch (e) {
      setError(e.message)
    }
  }
  const remove = async (m) => {
    setError('')
    try {
      await call('message-delete', { id: m.id })
      setMessages((all) => all.filter((x) => x.id !== m.id))
      setToast({
        message: `Message de ${m.name} supprimé.`,
        undo: async () => {
          setToast(null)
          const ok = await call('message-restore', { message: m }).catch(() => null)
          if (ok) setMessages((all) => [...all, m].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)))
        },
      })
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <h1 className="admin-title">Messages</h1>
      <div className="chips" role="group" aria-label="Filtrer les messages">
        <button type="button" className={`chip ${filter === 'unread' ? 'active' : ''}`} aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>
          Non lus ({unread})
        </button>
        <button type="button" className={`chip ${filter === 'all' ? 'active' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          Tous ({list.length})
        </button>
      </div>
      {error && (
        <p className="form-alert" role="alert">
          ⚠ {error}
        </p>
      )}
      {shown.length ? (
        <ul className="admin-list">
          {shown.map((m) => (
            <li key={m.id} className={`panel msg-card ${m.read ? '' : 'unread'}`}>
              <div className="resa-head">
                {!m.read && <span className="status st-pending">Non lu</span>}
                <strong>{m.subject}</strong>
                <span className="muted small">{dateTime(m.createdAt)}</span>
              </div>
              <p className="msg-from">
                <strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a>
              </p>
              <p className="msg-text">{m.message}</p>
              <div className="resa-actions">
                <a className="btn btn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re : ${m.subject}`)}`}>
                  Répondre par e-mail
                </a>
                <button type="button" className="btn btn-link" onClick={() => toggleRead(m)}>
                  {m.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                </button>
                <button type="button" className="btn btn-danger-link resa-cancel" onClick={() => remove(m)}>
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <h2>{list.length ? 'Tous les messages sont lus' : 'Aucun message pour le moment'}</h2>
          <p className="muted">
            {list.length ? 'Affichez « Tous » pour relire les anciens messages.' : 'Les messages envoyés depuis la page Contact du site arriveront ici.'}
          </p>
          {list.length > 0 && (
            <button type="button" className="btn btn-secondary" onClick={() => setFilter('all')}>
              Afficher tous les messages
            </button>
          )}
        </div>
      )}
    </>
  )
}
