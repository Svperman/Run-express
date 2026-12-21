// Fichier .ics (iPhone, Google Agenda, Outlook) avec deux rendez-vous : départ et retour.

import { DEMO } from './data.js'

const PREFIX = DEMO ? '[Démo] ' : ''

// La Réunion est à UTC+4 toute l'année (pas de changement d'heure).
const toUtc = (date, time, plusMinutes = 0) =>
  new Date(new Date(`${date}T${time}:00+04:00`).getTime() + plusMinutes * 60000).toISOString().replace(/[-:]|\.\d{3}/g, '')

const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n')

export function buildIcs(r) {
  const event = (kind, title, date, time, note) => [
    'BEGIN:VEVENT',
    `UID:${r.reference}-${kind}@run-express`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${toUtc(date, time)}`,
    `DTEND:${toUtc(date, time, 30)}`,
    `SUMMARY:${esc(title)}`,
    `LOCATION:${esc(r.city)}`,
    `DESCRIPTION:${esc(note)}`,
    'STATUS:TENTATIVE',
    'END:VEVENT',
  ]
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Run Express//Reservation//FR',
    'METHOD:PUBLISH',
    ...event('depart', `${PREFIX}Départ : ${r.car}`, r.startDate, r.startTime, DEMO ? 'Site de démonstration : aucune voiture n’est réservée.' : `Demande ${r.reference}, à confirmer par Run Express. Prévoir permis et carte bancaire.`),
    ...event('retour', `${PREFIX}Retour : ${r.car}`, r.endDate, r.endTime, DEMO ? 'Site de démonstration : aucune voiture n’est réservée.' : `Demande ${r.reference}. Rendre le véhicule avec le plein.`),
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export function downloadIcs(r) {
  const url = URL.createObjectURL(new Blob([buildIcs(r)], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `run-express-${r.reference}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
