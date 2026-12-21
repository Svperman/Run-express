import { Link, NavLink } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { CARS, CGL_VERSION, CONTACT, DEMO, LEGAL, LEGAL_NAV, filled } from '../data.js'
import { usePageTitle } from '../utils.js'

/** Valeur à compléter : surlignée pour être repérée tout de suite (« non défini » sur le site de démonstration). */
export function V({ children }) {
  const text = String(children ?? '')
  if (!text.startsWith('À compléter')) return <>{text}</>
  return DEMO ? <em>non défini (démonstration)</em> : <mark className="todo">{text}</mark>
}

function LegalLayout({ title, intro, children }) {
  usePageTitle(title)
  return (
    <>
      <PageHero title={title} subtitle={intro} />
      <main className="page legal">
        <nav className="legal-nav" aria-label="Informations légales">
          <ul>
            {LEGAL_NAV.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <article className="legal-body">
          {children}
          <p className="legal-updated">Dernière mise à jour : {LEGAL.updatedAt}.</p>
        </article>
      </main>
    </>
  )
}

const Contact = () => (
  <>
    {(filled(CONTACT.email) || !DEMO) && (
      <>
        par e-mail à <V>{CONTACT.email}</V>,{' '}
      </>
    )}
    {(filled(CONTACT.phone) || !DEMO) && (
      <>
        par téléphone au <V>{CONTACT.phone}</V>,{' '}
      </>
    )}
    via le{' '}
    <Link to="/contact">formulaire de contact</Link>
  </>
)

/** Rappel en tête des pages légales du site de démonstration. */
const DemoNote = ({ children }) => (DEMO ? <p className="demo-note">{children}</p> : null)

/* ---------------- Mentions légales ---------------- */
export function MentionsLegales() {
  const L = LEGAL
  return (
    <LegalLayout title="Mentions légales" intro="Qui édite et qui héberge ce site.">
      <h2>Éditeur du site</h2>
      {DEMO ? (
        <>
          <p>
            Run Express est un <strong>projet personnel de démonstration</strong>, sans activité commerciale. L’entreprise,
            les véhicules, les prix et les agences présentés sont fictifs.
          </p>
          <p>
            Le site est édité par un particulier, à titre non professionnel. Pour le joindre : <Contact />.
          </p>
        </>
      ) : (
      <dl className="legal-dl">
        <dt>Entreprise</dt>
        <dd>
          <V>{L.company}</V>
        </dd>
        <dt>Forme juridique</dt>
        <dd>
          <V>{L.legalForm}</V>
        </dd>
        <dt>Capital social</dt>
        <dd>
          <V>{L.capital}</V>
        </dd>
        <dt>Immatriculation</dt>
        <dd>
          <V>{L.siren}</V>
        </dd>
        <dt>TVA intracommunautaire</dt>
        <dd>
          <V>{L.vat}</V>
        </dd>
        <dt>Adresse</dt>
        <dd>
          <V>{CONTACT.address}</V>
        </dd>
        <dt>Téléphone</dt>
        <dd>
          <V>{CONTACT.phone}</V>
        </dd>
        <dt>E-mail</dt>
        <dd>
          <V>{CONTACT.email}</V>
        </dd>
        <dt>Directeur de la publication</dt>
        <dd>
          <V>{L.director}</V>
        </dd>
      </dl>
      )}

      <h2>Hébergeur</h2>
      <p>
        {L.host.name}, {L.host.address}. Contact : <a href={L.host.contact}>{L.host.contact.replace('https://', '')}</a>.
      </p>

      {!DEMO && (
      <>
      <h2>Médiation de la consommation</h2>
      <p>
        En cas de litige non résolu avec nous, vous pouvez saisir gratuitement le médiateur de la consommation :{' '}
        <V>{L.mediator}</V> — <V>{L.mediatorContact}</V>. Avant de le saisir, adressez-nous d’abord une réclamation
        écrite (<Contact />
        ).
      </p>
      </>
      )}

      <h2>Propriété intellectuelle et crédits</h2>
      <p>
        Les textes, le logo et la mise en page du site appartiennent à l’éditeur. Toute reproduction sans autorisation
        est interdite.
      </p>
      <p>Photographies issues de Wikimedia Commons, utilisées selon leur licence (auteur et licence sur chaque page) :</p>
      <ul>
        {CARS.filter((c) => c.file).map((c) => (
          <li key={c.id}>
            {c.name} :{' '}
            <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}`}>page du fichier sur Wikimedia Commons</a>
          </li>
        ))}
        <li>
          Paysages de La Réunion (accueil) :{' '}
          <a href="https://commons.wikimedia.org/wiki/File:L%27Ermitage_beach,_R%C3%A9union.jpg">plage de l’Ermitage</a>,{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Volcan_de_la_Fournaise_-_Ile_de_la_R%C3%A9union.jpg">Piton de la Fournaise</a>,{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Ile_de_La_R%C3%A9union._Avril_2015_Cap_Noir.jpg">Cap Noir</a>
        </li>
      </ul>
      <p>
        Icônes : <a href="https://lucide.dev/license">Lucide</a> (licence ISC).
      </p>
    </LegalLayout>
  )
}

/* ---------------- Conditions générales de location ---------------- */
export function ConditionsGenerales() {
  const R = LEGAL.rental
  return (
    <LegalLayout title="Conditions générales de location" intro={`Version du ${LEGAL.updatedAt}. Elles s’appliquent à toute réservation faite sur ce site.`}>
      <DemoNote>
        Exemple de conditions, sans valeur contractuelle : ce site est une démonstration et aucune voiture n’est louée.
      </DemoNote>
      <p className="legal-lead">
        Les présentes conditions régissent la location de véhicules sans chauffeur par <V>{LEGAL.company}</V> (ci-après «
        Run Express ») à toute personne (ci-après « le locataire »). En cochant la case « J’accepte les conditions générales
        de location » lors de la réservation, le locataire déclare les avoir lues et acceptées. La version acceptée est
        enregistrée avec la réservation (version {CGL_VERSION}).
      </p>

      <h2>1. Réservation</h2>
      <ol>
        <li>Le locataire choisit le lieu de prise en charge, les dates et heures, puis le véhicule.</li>
        <li>Il vérifie le récapitulatif (véhicule, dates, prix total) et peut le modifier avant l’envoi.</li>
        <li>Il indique ses coordonnées, accepte les présentes conditions et envoie sa demande de réservation.</li>
        <li>
          Run Express vérifie la disponibilité et confirme la réservation par e-mail. <strong>Le contrat de location est
          formé à la réception de cette confirmation.</strong> Sans confirmation, la demande n’engage pas le locataire.
        </li>
      </ol>
      <p>Le contrat est conclu en français. Le locataire peut obtenir une copie des présentes conditions sur cette page.</p>

      <h2>2. Conditions pour conduire</h2>
      <ul>
        <li>
          Âge minimum : <V>{R.minAge}</V>.
        </li>
        <li>
          Permis de conduire valide (catégorie B) détenu depuis au moins <V>{R.licenceYears}</V>.
        </li>
        <li>Pièce d’identité et carte bancaire au nom du conducteur principal, présentées à la remise des clés.</li>
        <li>Seuls les conducteurs inscrits au contrat peuvent conduire le véhicule.</li>
      </ul>

      <h2>3. Prix</h2>
      <p>
        Les prix sont indiqués en euros, toutes taxes comprises (TVA à 8,5 % applicable à La Réunion). Le prix total est
        calculé par jour de location : chaque période de 24 heures entamée est facturée une journée. Il comprend :
        kilométrage illimité, assurance responsabilité civile et assistance 24 h/24. Les options éventuelles sont
        facturées en plus et indiquées avant la remise des clés.
      </p>

      <h2>4. Paiement</h2>
      <p>
        Le paiement se fait à la prise en charge du véhicule, par carte bancaire. Aucun paiement n’est demandé sur le site.
      </p>

      <h2>5. Dépôt de garantie</h2>
      <p>
        Un dépôt de garantie de <V>{R.deposit}</V> est bloqué sur la carte bancaire du conducteur principal au départ
        (empreinte bancaire). Il est libéré au retour du véhicule, déduction faite des sommes éventuellement dues
        (carburant, dommages dans la limite de la franchise, frais de retard).
      </p>

      <h2>6. Annulation et absence de droit de rétractation</h2>
      <p>
        Conformément à l’article L221-28, 12° du Code de la consommation, <strong>le droit de rétractation de 14 jours ne
        s’applique pas</strong> aux locations de voitures prévues à une date ou pour une période déterminée.
      </p>
      <ul>
        <li>
          Annulation sans frais jusqu’à <V>{R.freeCancellation}</V>, en nous contactant (<Contact />
          ).
        </li>
        <li>
          Au-delà, ou en cas de non-présentation : <V>{R.lateCancellation}</V>.
        </li>
        <li>Si Run Express ne peut pas fournir le véhicule, il propose un véhicule équivalent ou annule sans frais.</li>
      </ul>

      <h2>7. Remise et restitution du véhicule</h2>
      <ul>
        <li>Un état des lieux contradictoire est fait au départ et au retour ; le locataire peut y ajouter ses remarques.</li>
        <li>
          Le véhicule est remis avec le plein et doit être rendu avec le plein. À défaut, le carburant manquant est facturé :{' '}
          <V>{R.fuelFee}</V>.
        </li>
        <li>
          Retour en retard : <V>{R.lateReturn}</V>.
        </li>
      </ul>

      <h2>8. Utilisation du véhicule</h2>
      <p>
        Le locataire utilise le véhicule en bon père de famille, sur les routes ouvertes à la circulation de La Réunion.
        Sont interdits : la sous-location, le transport rémunéré de personnes, les compétitions, la conduite sous
        l’emprise d’alcool ou de stupéfiants. Les amendes et infractions commises pendant la location sont à la charge du
        locataire.
      </p>

      <h2>9. Assurance, dommages et franchise</h2>
      <p>
        Le véhicule est assuré en responsabilité civile. En cas de dommages au véhicule ou de vol, une franchise de{' '}
        <V>{R.franchise}</V> reste à la charge du locataire, sauf faute grave ou non-respect des présentes conditions, où
        il peut être tenu de la totalité des réparations. Tout accident, vol ou dommage doit être déclaré à Run Express
        dans les 48 heures, avec un constat amiable en cas d’accident.
      </p>

      <h2>10. Panne et assistance</h2>
      <p>
        En cas de panne ou d’accident, le locataire se met en sécurité et appelle Run Express au <V>{CONTACT.phone}</V>.
        Run Express organise l’assistance et, si besoin, un véhicule de remplacement.
      </p>

      <h2>11. Réclamations et médiation</h2>
      <p>
        Toute réclamation est adressée à Run Express (<Contact />
        ). Si aucune solution n’est trouvée, le locataire peut saisir gratuitement le médiateur de la consommation :{' '}
        <V>{LEGAL.mediator}</V> — <V>{LEGAL.mediatorContact}</V>.
      </p>

      <h2>12. Données personnelles</h2>
      <p>
        Les informations fournies servent à traiter la réservation. Voir la{' '}
        <Link to="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>13. Droit applicable</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de litige, et après tentative de règlement amiable
        et de médiation, les tribunaux compétents sont ceux prévus par la loi.
      </p>
    </LegalLayout>
  )
}

/* ---------------- Politique de confidentialité ---------------- */
export function Confidentialite() {
  return (
    <LegalLayout title="Politique de confidentialité" intro="Quelles données nous gardons, pourquoi, combien de temps, et vos droits.">
      <DemoNote>
        Site de démonstration : les informations saisies dans une réservation servent à la vérifier, puis sont oubliées. Elles
        ne sont ni enregistrées ni envoyées par e-mail. Seuls les messages du formulaire de contact sont conservés.
      </DemoNote>
      <h2>Responsable du traitement</h2>
      <p>
        {DEMO ? (
          'L’éditeur du site, un particulier'
        ) : (
          <>
            <V>{LEGAL.company}</V>, <V>{CONTACT.address}</V>
          </>
        )}
        . Pour toute question sur vos données : <Contact />.
      </p>

      <h2>Données collectées et utilisation</h2>
      <div className="table-wrap">
        <table className="legal-table">
          <thead>
            <tr>
              <th scope="col">Quand</th>
              <th scope="col">Données</th>
              <th scope="col">Pourquoi</th>
              <th scope="col">Base légale</th>
              <th scope="col">Durée de conservation</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Demande de réservation</td>
              <td>Nom, prénom, e-mail, téléphone (facultatif), lieu, dates, véhicule, acceptation des CGL (version et date)</td>
              <td>
                {DEMO
                  ? 'Vérifier les champs et montrer la page de confirmation'
                  : 'Traiter et confirmer la réservation, préparer la remise des clés, vous joindre si besoin'}
              </td>
              <td>{DEMO ? 'Intérêt légitime (montrer le fonctionnement du site)' : 'Exécution du contrat (mesures précontractuelles)'}</td>
              <td>
                {DEMO
                  ? 'Aucune conservation sur le serveur'
                  : 'Téléphone supprimé 3 mois après la fin de la location. Le reste : 3 ans après la fin de la location, ou 10 ans si le montant atteint 120 € (art. L213-1 du Code de la consommation), puis suppression.'}
              </td>
            </tr>
            <tr>
              <td>Formulaire de contact</td>
              <td>Nom, e-mail, sujet, message</td>
              <td>Répondre à votre demande</td>
              <td>Intérêt légitime (répondre aux demandes reçues)</td>
              <td>1 an après la réception, puis suppression</td>
            </tr>
            <tr>
              <td>Statistiques de visite</td>
              <td>Pages vues, site d’origine, pays, type d’appareil et de navigateur, sans cookie ni identifiant conservé</td>
              <td>Savoir quelles pages sont utiles et améliorer le site</td>
              <td>Intérêt légitime (mesure d’audience)</td>
              <td>Statistiques agrégées ; aucun suivi d’un jour à l’autre ni d’un site à l’autre</td>
            </tr>
            <tr>
              <td>Sécurité du site</td>
              <td>Adresse IP (de façon temporaire)</td>
              <td>Limiter les envois abusifs et les tentatives de connexion à l’administration</td>
              <td>Intérêt légitime (sécurité)</td>
              <td>1 heure au maximum</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Les données sont utilisées uniquement par Run Express. Elles ne sont ni vendues, ni louées, ni utilisées pour de la
        publicité. Aucune décision automatisée n’est prise à votre sujet.
      </p>

      <h2>Brouillons gardés sur votre appareil</h2>
      <p>
        Pour ne pas perdre vos réponses, les formulaires de réservation et de contact sont gardés dans votre navigateur
        (stockage local), sur votre appareil uniquement, jusqu’à l’envoi ou jusqu’à ce que vous cliquiez sur « Effacer mes
        informations ». Rien n’est transmis tant que vous n’avez pas envoyé le formulaire.
      </p>

      <h2>WhatsApp</h2>
      <p>
        Le bouton WhatsApp ouvre l’application WhatsApp (Meta) seulement si vous cliquez dessus. Les échanges sont alors
        soumis à la politique de confidentialité de WhatsApp.
      </p>

      <h2>Sous-traitants</h2>
      <ul>
        <li>
          <strong>Vercel Inc.</strong> (États-Unis) : hébergement du site et du serveur.
        </li>
        <li>
          <strong>Upstash, Inc.</strong> : base de données où sont enregistrés {DEMO ? 'les messages de contact' : 'les réservations et les messages'}.
        </li>
        <li>
          <strong>Resend</strong> (États-Unis) : {DEMO ? 'alerte par e-mail lorsqu’un message de contact arrive.' : 'envoi des e-mails liés à votre réservation (accusé de réception, confirmation, annulation).'}
        </li>
        <li>
          <strong>Google</strong> : les avis clients affichés sont récupérés par notre serveur auprès de Google ; votre
          navigateur ne contacte Google que si vous cliquez sur un lien vers Google Maps.
        </li>
        <li>
          <strong>Wikimedia Foundation</strong> (États-Unis) : certaines photos du site sont chargées depuis Wikimedia
          Commons, qui reçoit alors votre adresse IP.
        </li>
      </ul>
      <p>
        Ces prestataires peuvent traiter des données hors de l’Union européenne, notamment aux États-Unis. Ces transferts
        sont encadrés par le cadre de protection des données UE–États-Unis ou par les clauses contractuelles types de la
        Commission européenne, selon le prestataire.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez accéder à vos données, les faire corriger ou supprimer, vous opposer à leur utilisation, en demander la
        limitation ou la portabilité. Écrivez-nous : <Contact />. Nous répondons sous un mois.
      </p>
      <p>
        Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL :{' '}
        <a href="https://www.cnil.fr/fr/plaintes">cnil.fr/fr/plaintes</a>.
      </p>
    </LegalLayout>
  )
}

/* ---------------- Cookies ---------------- */
export function Cookies() {
  return (
    <LegalLayout title="Cookies et stockage" intro="Ce site n’utilise aucun cookie publicitaire ni traceur tiers.">
      <p className="legal-lead">
        Nous n’utilisons que des éléments strictement nécessaires au fonctionnement du site. Ils sont dispensés de
        consentement : c’est pourquoi aucun bandeau cookies ne s’affiche.
      </p>
      <div className="table-wrap">
        <table className="legal-table">
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">Type</th>
              <th scope="col">Rôle</th>
              <th scope="col">Durée</th>
              <th scope="col">Consentement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>runexpress:booking-draft, runexpress:contact-draft</td>
              <td>Stockage local du navigateur</td>
              <td>Garder les formulaires en cours de saisie</td>
              <td>Jusqu’à l’envoi ou l’effacement</td>
              <td>Non requis</td>
            </tr>
            <tr>
              <td>runexpress:search, runexpress:filters, runexpress:faq-…, runexpress:scroll:…, runexpress:confirmed</td>
              <td>Stockage de session</td>
              <td>Garder la recherche, la position dans la page et la confirmation</td>
              <td>Jusqu’à la fermeture de l’onglet</td>
              <td>Non requis</td>
            </tr>
            <tr>
              <td>Vercel Web Analytics</td>
              <td>Script de mesure d’audience servi par le site lui-même</td>
              <td>Compter les pages vues, sans cookie ni identifiant conservé (un code temporaire, renouvelé chaque jour, évite de compter deux fois une même visite)</td>
              <td>24 heures au maximum</td>
              <td>Non requis</td>
            </tr>
            <tr>
              <td>rx_admin</td>
              <td>Cookie</td>
              <td>Session de l’équipe sur la page d’administration (jamais déposé chez les clients)</td>
              <td>12 heures</td>
              <td>Non requis</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Vous pouvez effacer ces données à tout moment depuis les réglages de votre navigateur (« Effacer les données de
        navigation ») ou avec le bouton « Effacer mes informations » des formulaires.
      </p>
      <p>
        Les photos chargées depuis Wikimedia Commons ne déposent pas de cookie, mais transmettent votre adresse IP à la
        Wikimedia Foundation (voir la <Link to="/confidentialite">politique de confidentialité</Link>).
      </p>
    </LegalLayout>
  )
}

/* ---------------- Accessibilité ---------------- */
export function Accessibilite() {
  return (
    <LegalLayout title="Déclaration d’accessibilité" intro="Notre engagement pour un site utilisable par tous.">
      <h2>État de conformité</h2>
      <p>
        Le site Run Express est <strong>partiellement conforme</strong> aux règles d’accessibilité (WCAG 2.1, niveau AA).
        Aucun audit complet par un organisme indépendant n’a encore été réalisé.
      </p>
      <h2>Ce qui est en place</h2>
      <ul>
        <li>Navigation complète au clavier, avec un repère visible sur l’élément actif.</li>
        <li>Noms affichés au-dessus des champs, erreurs expliquées et reliées aux champs concernés.</li>
        <li>Boutons inactifs accompagnés d’une explication.</li>
        <li>Contrastes de couleurs vérifiés pour les textes et les boutons.</li>
        <li>Animations réduites si vous l’avez demandé dans les réglages de votre appareil.</li>
      </ul>
      <h2>Limites connues</h2>
      <ul>
        <li>Le carrousel de photos de l’accueil défile automatiquement et ne propose pas de bouton pause.</li>
      </ul>
      <h2>Signaler un problème</h2>
      <p>
        Si vous ne parvenez pas à utiliser une partie du site, contactez-nous (<Contact />
        ) : nous vous répondrons et vous aiderons à réserver par un autre moyen.
      </p>
      <h2>Recours</h2>
      <p>
        Si vous n’obtenez pas de réponse satisfaisante, vous pouvez saisir le Défenseur des droits :{' '}
        <a href="https://www.defenseurdesdroits.fr">defenseurdesdroits.fr</a>.
      </p>
    </LegalLayout>
  )
}
