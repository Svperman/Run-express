# Run Express — Location de voiture

Site de location de voitures (La Réunion), en React + Vite + React Router.

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

## Mode démonstration

`DEMO = true` dans `src/data.js` : bandeau sur toutes les pages, réservations simulées (rien n'est enregistré ni envoyé),
pages légales adaptées et site non référencé par Google. Les messages du formulaire de contact, eux, arrivent bien dans `/admin`.
Avant une vraie activité : `DEMO = false` et remplir tous les « À compléter ».

## Pages

| Adresse            | Page                                                              |
|--------------------|-------------------------------------------------------------------|
| `/`                | Accueil : hero plein écran + recherche, section bento             |
| `/vehicules`       | Liste simple des véhicules (recherche modifiable, filtres)        |
| `/vehicules/:id`   | Fiche véhicule en split screen (photo à gauche, infos à droite)   |
| `/reservation`     | Coordonnées, paiement, confirmation                               |
| `/presentation`    | Présentation de Run Express                                       |
| `/faq`             | Questions fréquentes (avec recherche)                             |
| `/contact`         | Formulaire de contact + coordonnées et horaires                   |

Parcours : recherche (lieu, dates, heures) → liste → fiche → réservation. La recherche est partagée entre les pages (`src/search.jsx`).

Menu du haut : Présentation, FAQ, Contact. Le pied de page contient le plan du site avec toutes les pages.

## Règles d'ergonomie appliquées

- **Boutons simples** : un bouton principal jaune, un secondaire bordé, des liens soulignés ; chaque libellé dit ce qu'il fait.
- **Noms au-dessus des champs**, avec une aide courte si besoin.
- **Erreurs qui aident** : affichées sous le champ quand on le quitte, elles disent comment corriger.
- **Position gardée** : retour arrière ou rechargement = même endroit ; filtres, ville et recherche FAQ conservés.
- **Progression maintenue** : réservation en 4 étapes, brouillons de réservation et de contact gardés sur l'appareil.
- **Sélections évidentes** : voiture choisie encadrée « ✓ Votre choix », filtres actifs en bleu, ville choisie cochée.
- **Supprimer à part** : « Effacer » séparé en bas, en rouge, avec « Annuler » pendant 8 secondes.
- **Pages vides utiles** : aucun véhicule, aucune réponse FAQ, page introuvable : explication + boutons pour s'en sortir.
- **Bouton grisé expliqué** : la liste des champs manquants s'affiche à côté ; un clic amène au premier champ à corriger.
- **Réserver à portée de pouce** : sur mobile, une barre fixe garde le prix et « Réserver » visibles sur la fiche véhicule.
- **Zones de clic** : 44 px minimum au doigt (menus, listes, pied de page).
- **Attente visible** : « Vérification des disponibilités… », et un message clair si la vérification échoue.
- **Squelettes de chargement** : avant le JavaScript (`index.html`), pour les véhicules (`src/components/Skeleton.jsx`) et pour chaque photo (`src/img.jsx`).
- **Fin de parcours soignée** : étapes suivantes, ajout à l'agenda (`src/calendar.js`) et accusé de réception par e-mail (si `EMAIL_FROM` est configuré).
- **Lignes courtes** : textes limités à environ 65 caractères par ligne.

Composants réutilisables : `src/components/Form.jsx` (Field, SubmitButton, DangerZone, UndoToast, Progress) et `src/hooks.js` (useForm, usePersistentState).

## Où modifier quoi

- `src/data.js` : véhicules (`CARS`, avec description et caractéristiques), services inclus (`INCLUDED`), villes (`CITIES`), questions de la FAQ (`FAQ`), coordonnées (`CONTACT`), menu (`MAIN_NAV`) et plan du site (`SITEMAP`).
- `src/pages/` : contenu de chaque page.
- `src/components/` : en-tête, pied de page, bandeau des pages.
- `src/styles.css` : styles.
- `public/sitemap.xml` et `public/robots.txt` : pour Google, adresse actuelle `https://run-express.vercel.app` (à changer si vous prenez un nom de domaine).

## À faire

- Paiement en ligne : à brancher sur un prestataire (ex. Stripe Checkout). Aucune donnée de carte n'est collectée par le site.
- Ajouter une page « Conditions générales de location » (la case à cocher y fait référence).
- Vérifier les services inclus (`INCLUDED`) et les horaires d'agence (`TIMES` dans `src/search.jsx`, 7 h – 19 h).

- Compléter les coordonnées (téléphone, e-mail, adresse) dans `src/data.js`.
- Vérifier les réponses de la FAQ par rapport à vos conditions générales de location.
- Réservation et formulaire de contact : confirmation à l'écran seulement, rien n'est enregistré ni envoyé. Il faudra un back-end (ou un service d'envoi d'e-mail) pour la mise en service.
- À l'hébergement : configurer la redirection de toutes les adresses vers `index.html` (sinon `/faq` donnera une erreur 404 au rechargement). Sur Vercel, c'est réglé par `vercel.json`. Sur Netlify : fichier `public/_redirects` contenant `/* /index.html 200`.

## Mise en ligne automatique

Le dépôt GitHub `Svperman/Run-express` est relié à Vercel : chaque envoi sur la branche `main` met le site en ligne automatiquement (environ 1 minute).

Pour récupérer la dernière version sur votre PC :

```bash
git pull
npm install
npm run dev
```

## Administration (`/admin`)

Page à part (absente du menu et du plan du site, non indexée) : tableau de bord, réservations,
flotte et prix, messages de contact.

- Serveur : fonctions Vercel dans `api/` (code commun dans `server/`).
- Données : Upstash Redis, ajouté depuis Vercel > Storage (variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`).
- Connexion : variable d'environnement `ADMIN_PASSWORD` (10 caractères minimum), vérifiée côté serveur.
  Session de 12 h (cookie HttpOnly signé), 5 essais puis blocage de 15 minutes.
- En local (`npm run dev`), l'API tourne aussi, avec un stockage en mémoire :
  `ADMIN_PASSWORD=un-mot-de-passe npm run dev`.
