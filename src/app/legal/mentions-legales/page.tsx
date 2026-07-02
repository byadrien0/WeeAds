export const metadata = { title: 'Mentions légales' }

export default function MentionsLegalesPage() {
  return (
    <>
      <h1>Mentions légales</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <p>
        Conformément aux dispositions des articles 6-III et 19 de la loi n° 2004-575 du 21 juin 2004 pour la
        confiance dans l'économie numérique (LCEN), il est précisé aux utilisateurs du site Adnow (ci-après « le
        Site ») l'identité des différents intervenants dans le cadre de sa réalisation et de son suivi.
      </p>

      <h2>Éditeur du site</h2>
      <p>
        Le Site est édité par : <span className="placeholder">Raison sociale à compléter</span>, forme juridique{' '}
        <span className="placeholder">à compléter</span>, au capital de <span className="placeholder">à compléter</span>{' '}
        €, immatriculée au Registre du Commerce et des Sociétés sous le numéro SIREN{' '}
        <span className="placeholder">à compléter</span>, dont le siège social est situé{' '}
        <span className="placeholder">adresse à compléter</span>.
      </p>
      <ul>
        <li>Numéro de TVA intracommunautaire : <span className="placeholder">à compléter</span></li>
        <li>Directeur de la publication : <span className="placeholder">à compléter</span></li>
        <li>
          Contact : <a href="mailto:contact@adnow.online">contact@adnow.online</a>
        </li>
      </ul>

      <h2>Hébergement</h2>
      <p>
        Le Site est hébergé par : <span className="placeholder">Nom de l'hébergeur à compléter</span>,{' '}
        <span className="placeholder">adresse de l'hébergeur à compléter</span>.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        L'ensemble des éléments constituant le Site (textes, graphismes, logiciels, logo, marques, photographies)
        sont la propriété exclusive d'Adnow ou de ses partenaires, sauf mentions particulières. Toute
        reproduction, représentation, modification, publication ou adaptation, totale ou partielle, sans
        l'autorisation préalable écrite d'Adnow, est interdite.
      </p>

      <h2>Responsabilité</h2>
      <p>
        Adnow met en relation des annonceurs et des éditeurs de contenu (serveurs de jeux, sites, applications,
        communautés). Adnow ne saurait être tenue responsable du contenu des campagnes publicitaires diffusées
        dans la limite où celles-ci respectent la <a href="/legal/contenu-publicitaire">politique de contenu
        publicitaire</a>, ni de l'usage qui est fait des sommes versées aux éditeurs.
      </p>

      <h2>Contact</h2>
      <p>
        Pour toute question relative au Site, vous pouvez nous contacter à l'adresse{' '}
        <a href="mailto:contact@adnow.online">contact@adnow.online</a>.
      </p>
    </>
  )
}
