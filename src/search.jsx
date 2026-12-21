import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CITIES } from './data.js'
import { usePersistentState } from './hooks.js'
import { addDays, formatDate, normalize, toISO } from './utils.js'
import { Field } from './components/Form.jsx'

// Heures d'ouverture des agences, toutes les 30 minutes.
export const TIMES = []
for (let h = 7; h <= 19; h++) {
  for (const m of ['00', '30']) {
    if (h === 19 && m === '30') continue
    TIMES.push(`${String(h).padStart(2, '0')}:${m}`)
  }
}

export const formatTime = (t) => (t ? t.replace(':', ' h ') : '')
export const formatDateTime = (date, time) => `${formatDate(date)} à ${formatTime(time)}`

const toDate = (date, time) => new Date(`${date}T${time || '00:00'}:00`)

/** Nombre de jours facturés : par tranche de 24 h, 1 jour minimum. */
export function rentalDays({ startDate, startTime, endDate, endTime }) {
  if (!startDate || !endDate || !startTime || !endTime) return 0
  const ms = toDate(endDate, endTime) - toDate(startDate, startTime)
  return ms > 0 ? Math.max(1, Math.ceil(ms / 86400000)) : 0
}

export const isKnownCity = (city) => CITIES.some((c) => normalize(c) === normalize(city.trim()))

/** Erreurs de la recherche, rédigées pour dire comment corriger. */
export function validateSearch(s, now = new Date()) {
  const e = {}
  const today = toISO(now)
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  if (!s.city.trim()) e.city = 'Indiquez où vous récupérez le véhicule.'
  else if (!isKnownCity(s.city)) e.city = `Pas d’agence à « ${s.city.trim()} » : choisissez un lieu dans la liste.`

  if (!s.startDate) e.startDate = 'Choisissez le jour de prise en charge.'
  else if (s.startDate < today) e.startDate = `Cette date est passée : choisissez le ${formatDate(today)} ou après.`

  if (!s.startTime) e.startTime = 'Choisissez une heure.'
  else if (s.startDate === today && s.startTime <= nowTime) {
    const next = TIMES.find((t) => t > nowTime)
    e.startTime = next ? `Heure passée : choisissez ${formatTime(next)} ou plus tard.` : 'Agence fermée pour aujourd’hui : choisissez demain.'
  }

  if (!s.endDate) e.endDate = 'Choisissez le jour de retour.'
  else if (s.startDate && s.endDate < s.startDate) e.endDate = `Le retour doit être le ${formatDate(s.startDate)} ou après.`

  if (!s.endTime) e.endTime = 'Choisissez une heure.'
  else if (s.endDate && s.endDate === s.startDate && s.startTime && s.endTime <= s.startTime)
    e.endTime = `Le même jour, le retour doit être après ${formatTime(s.startTime)}.`

  return e
}

const SearchContext = createContext(null)

export function SearchProvider({ children }) {
  const tomorrow = addDays(toISO(new Date()), 1)
  const [search, setSearch] = usePersistentState('runexpress:search', {
    city: '',
    startDate: tomorrow,
    startTime: '09:00',
    endDate: addDays(tomorrow, 3),
    endTime: '09:00',
    vehicleId: '',
  })
  const value = useMemo(() => {
    const errors = validateSearch(search)
    return {
      search,
      setSearch,
      update: (patch) => setSearch((s) => ({ ...s, ...patch })),
      errors,
      isValid: Object.keys(errors).length === 0,
      days: rentalDays(search),
    }
  }, [search, setSearch])
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export const useSearch = () => useContext(SearchContext)

const FIELD_IDS = { city: 'city', startDate: 'start-date', startTime: 'start-time', endDate: 'end-date', endTime: 'end-time' }

/**
 * Formulaire de recherche : lieu, date + heure de départ, date + heure de retour, « Rechercher ».
 * variant="hero" (accueil) ou "compact" (liste, fiche véhicule).
 * secondary : bouton bordé, quand une autre action de la page est plus importante.
 */
export function SearchForm({ variant = 'hero', onSearch, submitLabel = 'Rechercher', idPrefix = '', secondary = false }) {
  const { search, update, errors, isValid } = useSearch()
  const [tried, setTried] = useState(false)
  const [touched, setTouched] = useState({})
  const [showCities, setShowCities] = useState(false)
  const cityRef = useRef(null)
  const id = (name) => `${idPrefix}${FIELD_IDS[name]}`
  const err = (name) => (tried || touched[name] ? errors[name] : undefined)
  const blur = (name) => () => setTouched((t) => ({ ...t, [name]: true }))
  const aria = (name) => ({
    'aria-invalid': err(name) ? true : undefined,
    'aria-describedby': err(name) ? `${id(name)}-error` : undefined,
  })

  const matches = useMemo(() => {
    const q = normalize(search.city.trim())
    return q ? CITIES.filter((c) => normalize(c).includes(q)) : CITIES
  }, [search.city])

  useEffect(() => {
    const close = (e) => cityRef.current && !cityRef.current.contains(e.target) && setShowCities(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const changeStartDate = (value) => {
    const patch = { startDate: value }
    if (value && search.endDate && search.endDate < value) patch.endDate = value
    update(patch)
  }

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    setShowCities(false)
    if (!isValid) {
      const first = Object.keys(FIELD_IDS).find((n) => errors[n])
      document.getElementById(id(first))?.focus()
      return
    }
    onSearch?.()
  }

  const today = toISO(new Date())

  return (
    <form className={`search-form search-form--${variant}`} onSubmit={submit} noValidate role="search" aria-label="Rechercher un véhicule">
      <div className="city-field sf-city" ref={cityRef}>
        <Field id={id('city')} label="Lieu de prise en charge" error={err('city')}>
          <input
            id={id('city')}
            autoComplete="off"
            placeholder="Ex. : Aéroport Roland-Garros"
            value={search.city}
            role="combobox"
            aria-expanded={showCities}
            aria-controls={`${id('city')}-list`}
            aria-autocomplete="list"
            {...aria('city')}
            onChange={(e) => {
              update({ city: e.target.value })
              setShowCities(true)
            }}
            onFocus={() => setShowCities(true)}
            onBlur={blur('city')}
            onKeyDown={(e) => e.key === 'Escape' && setShowCities(false)}
          />
        </Field>
        {showCities && (
          <div className="city-suggestions" role="listbox" id={`${id('city')}-list`}>
            {matches.length ? (
              matches.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="option"
                  aria-selected={c === search.city}
                  className={c === search.city ? 'selected' : ''}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    update({ city: c })
                    setShowCities(false)
                  }}
                >
                  {c === search.city && <span aria-hidden="true">✓ </span>}
                  {c}
                </button>
              ))
            ) : (
              <span>
                Aucune agence pour « {search.city} ». Nos lieux sont à La Réunion : essayez « Saint » ou
                « Aéroport ».
              </span>
            )}
          </div>
        )}
      </div>

      <Field id={id('startDate')} label="Départ" error={err('startDate')} className="sf-date">
        <input id={id('startDate')} type="date" min={today} value={search.startDate} {...aria('startDate')} onChange={(e) => changeStartDate(e.target.value)} onBlur={blur('startDate')} />
      </Field>
      <Field id={id('startTime')} label="Heure" error={err('startTime')} className="sf-time">
        <select id={id('startTime')} value={search.startTime} {...aria('startTime')} onChange={(e) => update({ startTime: e.target.value })} onBlur={blur('startTime')}>
          {TIMES.map((t) => (
            <option key={t} value={t}>
              {formatTime(t)}
            </option>
          ))}
        </select>
      </Field>
      <Field id={id('endDate')} label="Retour" error={err('endDate')} className="sf-date">
        <input id={id('endDate')} type="date" min={search.startDate || today} value={search.endDate} {...aria('endDate')} onChange={(e) => update({ endDate: e.target.value })} onBlur={blur('endDate')} />
      </Field>
      <Field id={id('endTime')} label="Heure" error={err('endTime')} className="sf-time">
        <select id={id('endTime')} value={search.endTime} {...aria('endTime')} onChange={(e) => update({ endTime: e.target.value })} onBlur={blur('endTime')}>
          {TIMES.map((t) => (
            <option key={t} value={t}>
              {formatTime(t)}
            </option>
          ))}
        </select>
      </Field>

      <button type="submit" className={`btn ${secondary ? 'btn-secondary' : 'btn-primary'} sf-submit`}>
        {submitLabel}
      </button>
    </form>
  )
}

/** Résumé de la recherche en une ligne. */
export function SearchSummary() {
  const { search, days } = useSearch()
  return (
    <p className="search-summary">
      <strong>{search.city}</strong>, du {formatDateTime(search.startDate, search.startTime)} au{' '}
      {formatDateTime(search.endDate, search.endTime)}, {days} jour{days > 1 ? 's' : ''}
    </p>
  )
}
