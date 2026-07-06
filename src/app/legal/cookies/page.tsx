export const metadata = { title: 'Politique de cookies' }

export default function CookiesPage() {
  return (
    <>
      <h1>Politique de cookies</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <h2>1. Qu'est-ce qu'un cookie ?</h2>
      <p>
        Un cookie est un petit fichier texte déposé sur votre terminal lors de la visite du Site, permettant de
        stocker des informations relatives à votre navigation.
      </p>

      <h2>2. Cookies utilisés</h2>
      <ul>
        <li><strong>Essentiels (exemptés de consentement) :</strong> session d'authentification, protection anti-CSRF, préférence de thème clair/sombre.</li>
        <li><strong>Mesure d'audience :</strong> statistiques de navigation anonymisées sur le site public.</li>
        <li><strong>Fonctionnels (avec consentement) :</strong> mémorisation de vos préférences d'affichage.</li>
      </ul>
      <p>WeeAds n'utilise pas de cookies publicitaires tiers sur son propre site.</p>

      <h2>3. Gestion de votre consentement</h2>
      <p>
        Lors de votre première visite, un bandeau vous permet d'accepter, de refuser ou de personnaliser les
        cookies non essentiels. Vous pouvez modifier votre choix à tout moment via le lien « Gérer les cookies »
        présent en pied de page.
      </p>

      <h2>4. Durée de conservation du consentement</h2>
      <p>Votre choix est conservé 6 mois, conformément aux recommandations de la CNIL.</p>

      <h2>5. Paramétrage de votre navigateur</h2>
      <p>
        Vous pouvez également configurer votre navigateur pour refuser l'ensemble des cookies. Ce paramétrage est
        indépendant du bandeau de consentement d'WeeAds et peut affecter le bon fonctionnement du Site.
      </p>
    </>
  )
}
