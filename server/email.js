// E-mails automatiques via Resend (resend.com). Activés par des variables d'environnement Vercel :
//   RESEND_API_KEY  clé API Resend
//   OWNER_EMAIL     votre adresse : alertes nouvelles réservations et messages
//   EMAIL_FROM      expéditeur, ex. « Run Express <reservations@runexpress.re> » (domaine vérifié dans Resend).
//                   Sans domaine vérifié, Resend n'envoie qu'à l'adresse de votre compte : les e-mails clients restent coupés.
const KEY = () => process.env.RESEND_API_KEY || ''
const FROM = () => process.env.EMAIL_FROM || 'Run Express <onboarding@resend.dev>'
const OWNER = () => process.env.OWNER_EMAIL || ''
export const SITE_URL = () => (process.env.SITE_URL || 'https://run-express.vercel.app').replace(/\/$/, '')

export const ownerEmailsEnabled = () => Boolean(KEY() && OWNER())
export const clientEmailsEnabled = () => Boolean(KEY() && process.env.EMAIL_FROM && !/resend\.dev/i.test(process.env.EMAIL_FROM))

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function layout(title, rows, outro) {
  const table = rows
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#5c6a85">${esc(k)}</td><td style="padding:6px 0;font-weight:700">${esc(v)}</td></tr>`)
    .join('')
  return `<div style="font-family:Inter,Arial,sans-serif;color:#14213d;max-width:560px;margin:auto">
  <div style="background:#123f86;color:#f4f7fc;padding:18px 22px;border-radius:12px 12px 0 0;font-weight:900;font-size:18px">RUN <span style="color:#ffc72c;font-style:italic">EXPRESS</span></div>
  <div style="border:1px solid #dde5f1;border-top:0;padding:22px;border-radius:0 0 12px 12px">
  <h1 style="font-size:20px;margin:0 0 14px">${esc(title)}</h1>
  <table style="border-collapse:collapse;font-size:15px">${table}</table>
  ${outro ? `<p style="margin:18px 0 0;line-height:1.6">${outro}</p>` : ''}
  </div></div>`
}
const asText = (title, rows, outro) =>
  [title, '', ...rows.filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k} : ${v}`), '', outro?.replace(/<[^>]+>/g, '') || ''].join('\n')

async function send({ to, subject, title, rows, outro, replyTo }) {
  if (!KEY() || !to) return false
  try {
    const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM(),
        to: [to],
        subject,
        html: layout(title, rows, outro),
        text: asText(title, rows, outro),
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    })
    if (!res.ok) console.error('E-mail non envoyé :', res.status, await res.text().catch(() => ''))
    return res.ok
  } catch (err) {
    console.error('E-mail non envoyé :', err.message)
    return false
  }
}

const when = (d, t) => `${d.split('-').reverse().join('/')} à ${t.replace(':', ' h ')}`
const resaRows = (r) => [
  ['Référence', r.id],
  ['Véhicule', r.carName],
  ['Lieu', r.city],
  ['Départ', when(r.startDate, r.startTime)],
  ['Retour', when(r.endDate, r.endTime)],
  ['Options', (r.options || []).map((o) => o.label).join(', ')],
  ['Livraison', r.deliveryAddress],
  ['Total TTC', `${r.total} €`],
]

export function notifyOwnerReservation(r) {
  if (!ownerEmailsEnabled()) return Promise.resolve(false)
  return send({
    to: OWNER(),
    replyTo: r.email,
    subject: `Nouvelle demande de réservation ${r.id} — ${r.carName}`,
    title: 'Nouvelle demande de réservation',
    rows: [['Client', `${r.firstName} ${r.lastName}`], ['E-mail', r.email], ['Téléphone', r.phone], ...resaRows(r)],
    outro: `À confirmer dans l’administration : <a href="${SITE_URL()}/admin">${SITE_URL()}/admin</a>`,
  })
}

export function notifyOwnerMessage(m) {
  if (!ownerEmailsEnabled()) return Promise.resolve(false)
  return send({
    to: OWNER(),
    replyTo: m.email,
    subject: `Nouveau message : ${m.subject}`,
    title: 'Nouveau message depuis le site',
    rows: [['De', m.name], ['E-mail', m.email], ['Sujet', m.subject], ['Message', m.message]],
    outro: 'Répondez directement à cet e-mail pour écrire au client.',
  })
}

/**
 * Accusé de réception envoyé au client dès sa demande.
 * L'adresse n'est pas encore vérifiée : l'e-mail ne reprend aucun texte libre (nom, adresse de livraison),
 * pour que le formulaire ne puisse pas servir à envoyer du contenu à un tiers.
 */
export function emailClientReceived(r) {
  if (!clientEmailsEnabled()) return Promise.resolve(false)
  return send({
    to: r.email,
    replyTo: OWNER() || undefined,
    subject: `Demande de réservation ${r.id} bien reçue`,
    title: 'Nous avons bien reçu votre demande',
    rows: resaRows({ ...r, deliveryAddress: '' }),
    outro: 'Votre réservation n’est pas encore confirmée : nous vérifions la disponibilité du véhicule et vous répondons par e-mail. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.',
  })
}

export function emailClientStatus(r) {
  if (!clientEmailsEnabled()) return Promise.resolve(false)
  if (r.status === 'confirmed')
    return send({
      to: r.email,
      replyTo: OWNER() || undefined,
      subject: `Votre réservation ${r.id} est confirmée`,
      title: `Bonjour ${r.firstName}, votre réservation est confirmée`,
      rows: resaRows(r),
      outro: 'Le jour du départ, munissez-vous de votre permis, d’une pièce d’identité et de votre carte bancaire. Paiement à la prise en charge. Pour toute question, répondez simplement à cet e-mail.',
    })
  if (r.status === 'cancelled')
    return send({
      to: r.email,
      replyTo: OWNER() || undefined,
      subject: `Votre réservation ${r.id} est annulée`,
      title: `Bonjour ${r.firstName}, votre réservation est annulée`,
      rows: resaRows(r),
      outro: `Pour toute question ou pour réserver d’autres dates, répondez à cet e-mail ou rendez-vous sur <a href="${SITE_URL()}">${SITE_URL().replace('https://', '')}</a>.`,
    })
  return Promise.resolve(false)
}
