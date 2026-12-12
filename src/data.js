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
  image: car.imageUrl || commons(car.file),
  imageLarge: car.imageUrl || commons(car.file, 1600),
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
  // La Réunion
  'Saint-Denis', 'Saint-Paul', 'Saint-Pierre', 'Le Tampon', 'Saint-André', 'Saint-Louis',
  'Le Port', 'Saint-Benoît', 'Saint-Joseph', 'Sainte-Marie', 'Saint-Leu', 'La Possession',
  'Sainte-Suzanne', 'Saint-Gilles-les-Bains', "L'Étang-Salé", 'Cilaos', 'Salazie', 'Saint-Philippe',
  'Aéroport Roland-Garros', 'Aéroport de Pierrefonds',
  // Métropole
  'Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Montpellier', 'Strasbourg',
  'Bordeaux', 'Lille', 'Rennes', 'Toulon', 'Grenoble', 'Dijon',
]

// Coordonnées affichées sur la page Contact : À COMPLÉTER avec vos vraies informations.
// Coordonnées affichées partout sur le site : remplacez chaque « À compléter ».
export const CONTACT = {
  phone: 'À compléter : téléphone (ex. 0692 12 34 56)',
  email: 'À compléter : e-mail (ex. contact@runexpress.re)',
  address: 'À compléter : adresse de l’agence',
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
        a: 'Mettez-vous en sécurité, puis appelez-nous au numéro indiqué sur la page Contact. Nous organisons l’assistance et, si besoin, un véhicule de remplacement.',
      },
      {
        q: 'Dois-je rendre le véhicule avec le plein ?',
        a: 'Oui, le véhicule est remis avec le plein et doit être rendu avec le plein. À défaut, le carburant manquant est facturé.',
      },
    ],
  },
]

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
   Tout ce qui commence par « À compléter » s'affiche surligné en jaune
   sur le site : remplacez-le par vos vraies informations.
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
