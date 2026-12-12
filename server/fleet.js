import { DEFAULT_CARS, CATEGORY_LABELS } from '../src/data.js'
import { HttpError } from './http.js'
import { getJSON, setJSON } from './store.js'

const KEY = 'rx:fleet'
const FUELS = ['Essence', 'Diesel', 'Hybride', 'Électrique']
const GEARBOXES = ['manual', 'automatic']
const EXTRA_ICONS = ['gps', 'seat']

export async function getFleet() {
  return (await getJSON(KEY)) || DEFAULT_CARS
}

const text = (v, max) => String(v ?? '').trim().slice(0, max)
const int = (v, min, max) => {
  const n = Number(v)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}

/** Vérifie la flotte envoyée par l'administration. Renvoie une liste propre ou une erreur lisible. */
export function cleanFleet(input) {
  if (!Array.isArray(input) || input.length > 60) throw new HttpError(400, 'Liste de véhicules invalide.')
  const ids = new Set()
  return input.map((c, i) => {
    const where = `Véhicule ${i + 1}${c?.name ? ` (« ${text(c.name, 40)} »)` : ''}`
    const fail = (msg) => {
      throw new HttpError(400, `${where} : ${msg}`, { index: i })
    }
    const name = text(c?.name, 60)
    if (!name) fail('indiquez un nom.')
    let id = text(c?.id, 60) || name
    id = id.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!id) fail('nom invalide.')
    if (ids.has(id)) fail('deux véhicules portent le même nom.')
    ids.add(id)
    const quantity = int(c.quantity ?? 1, 1, 50)
    if (quantity === null) fail('le nombre de voitures doit être un entier entre 1 et 50.')
    const price = int(c.price, 1, 2000)
    if (price === null) fail('le prix par jour doit être un nombre entier entre 1 et 2000 €.')
    if (!CATEGORY_LABELS[c.category]) fail('choisissez une catégorie.')
    if (!GEARBOXES.includes(c.gearbox)) fail('choisissez le type de boîte.')
    const s = c.specs || {}
    const seats = int(s.seats, 1, 9)
    const doors = int(s.doors, 2, 5)
    const bags = int(s.bags, 0, 9)
    if (seats === null) fail('nombre de places entre 1 et 9.')
    if (doors === null) fail('nombre de portes entre 2 et 5.')
    if (bags === null) fail('nombre de valises entre 0 et 9.')
    if (!FUELS.includes(s.fuel)) fail('choisissez le carburant.')
    const imageUrl = text(c.imageUrl, 500)
    if (imageUrl && !/^https:\/\/[^\s"'<>]+$/.test(imageUrl)) fail('l’adresse de la photo doit commencer par https://.')
    const file = text(c.file, 200)
    if (!imageUrl && !file) fail('ajoutez une photo (adresse https://).')
    const extras = (Array.isArray(c.extras) ? c.extras : [])
      .slice(0, 4)
      .map((e) => [EXTRA_ICONS.includes(e?.[0]) ? e[0] : 'gps', text(e?.[1], 30), text(e?.[2], 30)])
      .filter((e) => e[1] && e[2])
    return {
      id,
      name,
      category: c.category,
      gearbox: c.gearbox,
      price,
      quantity,
      available: c.available !== false,
      description: text(c.description, 600),
      specs: { seats, doors, bags, fuel: s.fuel, ac: Boolean(s.ac) },
      extras,
      ...(imageUrl ? { imageUrl } : { file }),
    }
  })
}

export const saveFleet = (cars) => setJSON(KEY, cars)
