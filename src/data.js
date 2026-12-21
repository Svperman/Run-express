// Données du site : modifiez ce fichier pour changer les véhicules, villes, FAQ et coordonnées.

const SLIDES_URL = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/L%27Ermitage_beach%2C_R%C3%A9union.jpg/1920px-L%27Ermitage_beach%2C_R%C3%A9union.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Volcan_de_la_Fournaise_-_Ile_de_la_R%C3%A9union.jpg/1920px-Volcan_de_la_Fournaise_-_Ile_de_la_R%C3%A9union.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Ile_de_La_R%C3%A9union._Avril_2015_Cap_Noir.jpg/1920px-Ile_de_La_R%C3%A9union._Avril_2015_Cap_Noir.jpg',
]
export const SLIDES = SLIDES_URL

// Photos du carrousel d'accueil (avec le nom du lieu affiché en légende).
export const HERO_SLIDES = [
  { place: 'Plage de l’Ermitage', area: 'Saint-Gilles, Ouest', src: SLIDES_URL[0] },
  { place: 'Piton de la Fournaise', area: 'Volcan, Sud-Est', src: SLIDES_URL[1] },
  { place: 'Cap Noir', area: 'Dos d’Âne, vue sur Mafate', src: SLIDES_URL[2] },
]


export const commons = (file, width = 800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`

// Chemin de stockage Wikimedia des photos par défaut (calculé une fois), pour viser le fichier directement
// sans redirection : la photo peut alors être optimisée par Vercel.
const WIKIMEDIA_PATH = {
  'Renault_Clio_R.S._Line_(V)_–_f_17102021.jpg': 'a/a4',
  '2021_Peugeot_3008_B_Hybrid4_1X7A5797.jpg': 'c/c8',
  'BMW_3-Series_F30_China_2014-04-14.jpg': '9/9a',
}
const wikimediaThumb = (file, width) => {
  const path = WIKIMEDIA_PATH[file]
  if (!path) return commons(file, width)
  const name = encodeURIComponent(file).replace(/%2C/g, ',').replace(/[()]/g, (c) => escape(c))
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${name}/${width}px-${name}`
}

// Caractéristiques : places, portes, valises, carburant, clim. La boîte est dans « gearbox ».
// extras : [icône, libellé, valeur] — icônes possibles : gps, seat.
export const DEFAULT_CARS = [
  {
    id: 'renault-clio',
    name: 'Renault Clio',
    category: 'citadine',
    gearbox: 'manual',
    price: 39,
    file: 'Renault_Clio_R.S._Line_(V)_–_f_17102021.jpg',
    description:
      'Compacte et économique, la Clio se faufile partout : idéale pour la ville, le littoral et les petites routes des Hauts.',
    specs: { seats: 5, doors: 5, bags: 2, fuel: 'Essence', ac: true },
    extras: [],
  },
  {
    id: 'peugeot-3008',
    name: 'Peugeot 3008',
    category: 'suv',
    gearbox: 'manual',
    price: 59,
    file: '2021_Peugeot_3008_B_Hybrid4_1X7A5797.jpg',
    description:
      'Spacieux et confortable, le 3008 hybride est parfait en famille ou entre amis, de la route des Laves aux cirques.',
    specs: { seats: 5, doors: 5, bags: 4, fuel: 'Hybride', ac: true },
    extras: [['gps', 'GPS', 'Inclus']],
  },
  {
    id: 'bmw-serie-3',
    name: 'BMW Série 3',
    category: 'premium',
    gearbox: 'automatic',
    price: 89,
    file: 'BMW_3-Series_F30_China_2014-04-14.jpg',
    description:
      'Berline premium à boîte automatique, sellerie cuir : le confort pour vos déplacements professionnels ou un séjour d’exception.',
    specs: { seats: 5, doors: 4, bags: 3, fuel: 'Diesel', ac: true },
    extras: [['seat', 'Intérieur', 'Cuir']],
  },
].map((car) => ({ available: true, ...car }))

// Photo : adresse directe (imageUrl) ou nom de fichier Wikimedia Commons (file).
export const withImage = (car) => ({
  ...car,
  image: car.imageUrl || wikimediaThumb(car.file, 1280),
  imageLarge: car.imageUrl || wikimediaThumb(car.file, 1920),
})

// Flotte par défaut, utilisée tant que l'administration n'a rien enregistré.
export const CARS = DEFAULT_CARS.map(withImage)

// Inclus dans toutes les locations : adaptez à votre offre.
export const INCLUDED = ['Kilométrage illimité', 'Assistance 24 h/24', 'Assurance responsabilité civile', 'Annulation sans frais jusqu’à 48 h avant']

// Ce qui n'est pas compris dans le prix : affiché sur chaque fiche véhicule.
export const NOT_INCLUDED = ['Carburant : véhicule remis avec le plein, à rendre avec le plein', 'Amendes et contraventions', 'Franchise en cas de dommages ou de vol', 'Options ci-dessous']

// Options payantes proposées à la réservation. Prix en euros TTC : adaptez-les à vos tarifs.
// per: 'day' = par jour de location, 'rental' = une fois par location.
export const OPTIONS = [
  { id: 'child-seat', label: 'Siège enfant ou rehausseur', price: 5, per: 'day' },
  { id: 'extra-driver', label: 'Conducteur supplémentaire', price: 5, per: 'day' },
  { id: 'delivery', label: 'Livraison à l’hôtel ou au domicile', price: 25, per: 'rental', hint: 'Nous apportons et récupérons la voiture à l’adresse indiquée.' },
]

export const optionPrice = (o, days) => (o.per === 'day' ? o.price * days : o.price)
export const optionLabel = (o) => `${o.price} € ${o.per === 'day' ? '/ jour' : 'par location'}`
/** Total des options choisies (liste d'identifiants). */
export const optionsTotal = (ids, days) =>
  OPTIONS.filter((o) => (ids || []).includes(o.id)).reduce((sum, o) => sum + optionPrice(o, days), 0)

export const CATEGORY_LABELS = { citadine: 'Citadine', suv: 'SUV', premium: 'Premium' }
export const GEARBOX_LABELS = { manual: 'Boîte manuelle', automatic: 'Boîte automatique' }

export const CITIES = [
  // Les aéroports d'abord : ce sont les lieux les plus demandés.
  'Aéroport Roland-Garros', 'Aéroport de Pierrefonds',
  'Saint-Denis', 'Saint-Paul', 'Saint-Pierre', 'Le Tampon', 'Saint-André', 'Saint-Louis',
  'Le Port', 'Saint-Benoît', 'Saint-Joseph', 'Sainte-Marie', 'Saint-Leu', 'La Possession',
  'Sainte-Suzanne', 'Saint-Gilles-les-Bains', "L'Étang-Salé", 'Cilaos', 'Salazie', 'Saint-Philippe',
]

// Site de démonstration : bandeau en haut des pages, réservations simulées (ni enregistrées ni envoyées),
// pages légales adaptées et site non référencé par Google.
// Avant d'ouvrir une vraie activité : passez à false ET remplissez tous les « À compléter » ci-dessous.
export const DEMO = true

/** Vrai si l'information a été remplie (ni vide, ni « À compléter »). */
export const filled = (value) => Boolean(value) && !String(value).startsWith('À compléter')

// Coordonnées affichées partout sur le site : remplacez chaque « À compléter ».
// Une coordonnée non remplie est simplement masquée.
export const CONTACT = {
  phone: 'À compléter : téléphone (ex. 0692 12 34 56)',
  email: 'À compléter : e-mail (ex. contact@runexpress.re)',
  address: 'À compléter : adresse de l’agence',
  // Numéro WhatsApp au format international, chiffres seulement (ex. 262692123456 pour 0692 12 34 56).
  // Tant qu'il est vide, le bouton WhatsApp ne s'affiche pas.
  whatsapp: '',
  hours: [
    ['Lundi – Vendredi', '8 h – 18 h'],
    ['Samedi', '8 h – 12 h'],
    ['Dimanche', 'Fermé'],
  ],
}

// Questions fréquentes : adaptez les réponses à vos conditions générales de location.
export const FAQ = [
  {
    section: 'Réservation',
    items: [
      {
        q: 'Comment réserver un véhicule ?',
        a: 'Choisissez votre ville et vos dates sur la page d’accueil, cliquez sur « Réserver » sous le véhicule souhaité puis remplissez le formulaire. Nous vous recontactons ensuite par e-mail pour confirmer la réservation.',
      },
      {
        q: 'Puis-je modifier ou annuler ma réservation ?',
        a: 'Oui. Contactez-nous le plus tôt possible via la page Contact en indiquant votre nom et vos dates de location. Les conditions d’annulation sont précisées dans nos conditions générales.',
      },
      {
        q: 'Le prix affiché est-il le prix final ?',
        a: 'Le total affiché est une estimation basée sur le tarif journalier et le nombre de jours. Les options (siège enfant, conducteur supplémentaire…) peuvent s’y ajouter.',
      },
    ],
  },
  {
    section: 'Conditions de location',
    items: [
      {
        q: 'Quels documents dois-je fournir ?',
        a: 'Un permis de conduire valide, une pièce d’identité et une carte bancaire au nom du conducteur principal.',
      },
      {
        q: 'Y a-t-il un âge minimum pour louer ?',
        a: 'Oui : l’âge minimum et l’ancienneté de permis demandés sont indiqués dans nos conditions générales de location (article 2).',
      },
      {
        q: 'Une caution est-elle demandée ?',
        a: 'Oui, un dépôt de garantie est bloqué sur votre carte bancaire au départ, puis libéré au retour du véhicule. Son montant figure dans nos conditions générales de location (article 5).',
      },
    ],
  },
  {
    section: 'Sur place',
    items: [
      {
        q: 'Où récupérer le véhicule ?',
        a: 'Le véhicule est remis dans la ville de prise en charge choisie lors de la réservation, y compris aux aéroports Roland-Garros et Pierrefonds.',
      },
      {
        q: 'Que faire en cas de panne ou d’accident ?',
        a: 'Mettez-vous en sécurité, puis contactez-nous depuis la page Contact. Nous organisons l’assistance et, si besoin, un véhicule de remplacement.',
      },
      {
        q: 'Dois-je rendre le véhicule avec le plein ?',
        a: 'Oui, le véhicule est remis avec le plein et doit être rendu avec le plein. À défaut, le carburant manquant est facturé.',
      },
    ],
  },
]

// Questions reprises sur chaque fiche véhicule, juste avant « Réserver » (même texte que dans la FAQ).
export const VEHICLE_FAQ = ['Quels documents dois-je fournir ?', 'Puis-je modifier ou annuler ma réservation ?', 'Dois-je rendre le véhicule avec le plein ?']

// Pages du site : sert au menu, au plan du site (pied de page) et au sitemap.xml.
export const MAIN_NAV = [
  { to: '/presentation', label: 'Présentation' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export const SITEMAP = [
  { to: '/', label: 'Accueil' },
  { to: '/vehicules', label: 'Nos véhicules' },
  { to: '/reservation', label: 'Réservation' },
  ...MAIN_NAV,
]

/* =========================================================
   Informations légales (pages Mentions légales, CGL, Confidentialité…)
   Tout ce qui commence par « À compléter » s'affiche surligné en jaune dans les pages légales
   (ou « non défini » en mode démonstration) : remplacez-le par vos vraies informations.
   ========================================================= */
export const LEGAL = {
  company: 'À compléter : nom de l’entreprise (ou vos nom et prénom si entreprise individuelle)',
  legalForm: 'À compléter : forme juridique (EI, SARL, SAS…)',
  capital: 'À compléter : capital social (sauf entreprise individuelle)',
  siren: 'À compléter : numéro SIREN / RCS (ex. RCS Saint-Denis 123 456 789)',
  vat: 'À compléter : numéro de TVA intracommunautaire',
  director: 'À compléter : nom du directeur de la publication',
  // Médiateur de la consommation : obligatoire (art. L612-1 du Code de la consommation).
  mediator: 'À compléter : nom du médiateur de la consommation',
  mediatorContact: 'À compléter : site internet et adresse du médiateur',
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
    contact: 'https://vercel.com/contact',
  },
  // Conditions de location (reprises dans les CGL).
  rental: {
    minAge: 'À compléter : âge minimum (ex. 21 ans)',
    licenceYears: 'À compléter : ancienneté de permis (ex. 2 ans)',
    deposit: 'À compléter : montant du dépôt de garantie selon la catégorie',
    franchise: 'À compléter : montant de la franchise en cas de dommages ou de vol',
    freeCancellation: '48 heures avant le départ',
    lateCancellation: 'À compléter : frais en cas d’annulation tardive ou de non-présentation',
    fuelFee: 'À compléter : prix du litre facturé + frais de service éventuels',
    lateReturn: 'À compléter : tolérance et facturation en cas de retour en retard',
  },
  updatedAt: '12 décembre 2026',
}

// Version des conditions générales de location : enregistrée avec chaque réservation.
export const CGL_VERSION = '2026-12-12'

export const LEGAL_NAV = [
  { to: '/mentions-legales', label: 'Mentions légales' },
  { to: '/conditions-generales', label: 'Conditions générales de location' },
  { to: '/confidentialite', label: 'Confidentialité' },
  { to: '/cookies', label: 'Cookies' },
  { to: '/accessibilite', label: 'Accessibilité' },
]

/* =========================================================
   Pages par lieu (/location-voiture/…) : textes pour Google et les visiteurs.
   ========================================================= */
export const LOCATIONS = [
  {
    slug: 'aeroport-roland-garros',
    city: 'Aéroport Roland-Garros',
    title: 'Location de voiture à l’aéroport Roland-Garros',
    short: 'Aéroport Roland-Garros',
    description: 'Louez une voiture à l’aéroport Roland-Garros (Sainte-Marie) : remise des clés à votre arrivée et prix TTC affichés avant de réserver.',
    intro: 'Vous atterrissez à Roland-Garros, à Sainte-Marie, au nord de l’île ? Réservez votre voiture avant de partir : elle vous attend à votre arrivée, et vous prenez la route dès la sortie de l’aéroport.',
    points: ['Remise des clés à l’arrivée de votre vol', 'Saint-Denis à environ 15 minutes, l’Ouest et ses plages par la route du Littoral', 'Restitution à l’aéroport avant votre vol retour'],
  },
  {
    slug: 'aeroport-pierrefonds',
    city: 'Aéroport de Pierrefonds',
    title: 'Location de voiture à l’aéroport de Pierrefonds',
    short: 'Aéroport de Pierrefonds',
    description: 'Location de voiture à l’aéroport de Pierrefonds (Saint-Pierre) : idéal pour découvrir le Sud sauvage et le Piton de la Fournaise.',
    intro: 'L’aéroport de Pierrefonds, à Saint-Pierre, est la porte d’entrée du Sud. Récupérez votre voiture sur place et partez vers le Piton de la Fournaise, Grand Anse ou le Sud sauvage.',
    points: ['Remise des clés à votre arrivée', 'Saint-Pierre et son front de mer à quelques minutes', 'Point de départ idéal pour la route du Volcan'],
  },
  {
    slug: 'saint-denis',
    city: 'Saint-Denis',
    title: 'Location de voiture à Saint-Denis',
    short: 'Saint-Denis',
    description: 'Location de voiture à Saint-Denis, chef-lieu de La Réunion : citadines, SUV et berlines, prix TTC affichés, réservation en ligne.',
    intro: 'Pour un séjour professionnel ou pour partir explorer l’île depuis le chef-lieu, louez une voiture à Saint-Denis. Une citadine suffit pour la ville, un SUV vous ouvre les routes des Hauts.',
    points: ['Proche de l’aéroport Roland-Garros', 'Accès rapide vers l’Est et le cirque de Salazie', 'Citadines faciles à garer en centre-ville'],
  },
  {
    slug: 'saint-pierre',
    city: 'Saint-Pierre',
    title: 'Location de voiture à Saint-Pierre',
    short: 'Saint-Pierre',
    description: 'Location de voiture à Saint-Pierre, dans le Sud de La Réunion : partez vers le Piton de la Fournaise, Cilaos et le Sud sauvage.',
    intro: 'Capitale du Sud, Saint-Pierre est le point de départ idéal pour le Piton de la Fournaise par la Plaine des Cafres, la route de Cilaos et les paysages du Sud sauvage.',
    points: ['Proche de l’aéroport de Pierrefonds', 'Route du Volcan et route de Cilaos à proximité', 'SUV conseillé pour les routes de montagne'],
  },
  {
    slug: 'saint-gilles-les-bains',
    city: 'Saint-Gilles-les-Bains',
    title: 'Location de voiture à Saint-Gilles-les-Bains',
    short: 'Saint-Gilles',
    description: 'Location de voiture à Saint-Gilles-les-Bains : plages de l’Ouest, lagon de l’Ermitage, Maïdo. Livraison possible à votre hôtel.',
    intro: 'Vous séjournez sur la côte Ouest ? Profitez des plages de Boucan Canot et de l’Ermitage, montez au point de vue du Maïdo au lever du soleil, et faites-vous livrer la voiture à votre hôtel.',
    points: ['Option livraison à l’hôtel ou au domicile', 'Plages de l’Ouest et lagon de l’Ermitage', 'Maïdo et cirque de Mafate (point de vue) à proximité'],
  },
  {
    slug: 'saint-paul',
    city: 'Saint-Paul',
    title: 'Location de voiture à Saint-Paul',
    short: 'Saint-Paul',
    description: 'Location de voiture à Saint-Paul, dans l’Ouest de La Réunion : marché forain, plages et routes des Hauts de l’Ouest.',
    intro: 'Entre son marché forain en bord de mer et les plages de l’Ouest, Saint-Paul est une base pratique pour rayonner sur toute la côte et dans les Hauts.',
    points: ['Côte Ouest et plages à proximité', 'Accès rapide à la route des Tamarins', 'Livraison possible à votre adresse'],
  },
]
