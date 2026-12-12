import { useCallback, useEffect, useRef, useState } from 'react'

const safeStorage = (type) => {
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

/**
 * Comme useState, mais la valeur est conservée dans le navigateur.
 * - 'session' : gardée tant que l'onglet est ouvert (position, filtres…)
 * - 'local'   : gardée même après fermeture (brouillons de formulaires)
 */
export function usePersistentState(key, initial, type = 'session') {
  const [value, setValue] = useState(() => {
    const store = safeStorage(type)
    try {
      const saved = store?.getItem(key)
      if (saved !== null && saved !== undefined) {
        const parsed = JSON.parse(saved)
        return typeof initial === 'object' && initial !== null && !Array.isArray(initial)
          ? { ...initial, ...parsed }
          : parsed
      }
    } catch {
      /* valeur illisible : on repart de la valeur initiale */
    }
    return typeof initial === 'function' ? initial() : initial
  })

  useEffect(() => {
    try {
      safeStorage(type)?.setItem(key, JSON.stringify(value))
    } catch {
      /* stockage plein ou désactivé : on ignore */
    }
  }, [key, type, value])

  return [value, setValue]
}

/**
 * Gestion de formulaire : brouillon sauvegardé, erreurs affichées après passage
 * dans le champ, liste de ce qui manque pour expliquer le bouton inactif.
 *
 * fields = { nom: { id, label, hint? } }
 * validate(values) => { nom: 'message d’erreur' }
 */
export function useForm({ storageKey, initial, fields, validate }) {
  const [values, setValues] = usePersistentState(storageKey, initial, 'local')
  const [touched, setTouched] = useState({})
  const errors = validate(values)
  const invalidNames = Object.keys(fields).filter((n) => errors[n])
  const isValid = invalidNames.length === 0

  const setValue = useCallback((name, value) => setValues((v) => ({ ...v, [name]: value })), [setValues])

  const field = (name) => {
    const { id, hint } = fields[name]
    const showError = touched[name] && errors[name]
    const describedBy = [hint && `${id}-hint`, showError && `${id}-error`].filter(Boolean).join(' ')
    return {
      id,
      name,
      value: values[name] ?? '',
      onChange: (e) => setValue(name, e.target.value),
      onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
      'aria-invalid': showError ? true : undefined,
      'aria-describedby': describedBy || undefined,
    }
  }

  const errorFor = (name) => (touched[name] ? errors[name] : undefined)
  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }))

  /** Affiche toutes les erreurs et place le curseur sur le premier champ à corriger. */
  const revealErrors = () => {
    setTouched(Object.fromEntries(Object.keys(fields).map((n) => [n, true])))
    const first = invalidNames[0]
    if (first) {
      const el = document.getElementById(fields[first].id)
      el?.focus()
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const reset = (next = initial) => {
    setValues(next)
    setTouched({})
  }

  const missingLabels = invalidNames.map((n) => fields[n].label)

  return { values, setValues, setValue, field, errors, errorFor, touch, isValid, missingLabels, revealErrors, reset }
}

/** Petit minuteur pour les messages « Annuler » qui disparaissent seuls. */
export function useTimeout(callback, delay, active) {
  const saved = useRef(callback)
  saved.current = callback
  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => saved.current(), delay)
    return () => clearTimeout(id)
  }, [delay, active])
}
