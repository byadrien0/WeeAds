export const metadata = { title: "Conditions générales d'utilisation" }

export default function CguPage() {
  return (
    <>
      <h1>Conditions générales d'utilisation</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <h2>1. Objet</h2>
      <p>
        Les présentes conditions générales d'utilisation (« CGU ») régissent l'accès et l'utilisation de la
        plateforme WeeAds, un service de mise en relation entre des annonceurs souhaitant diffuser des campagnes
        publicitaires et des éditeurs (serveurs de jeux, sites web, applications, communautés Discord) souhaitant
        monétiser leur audience. Toute création de compte implique l'acceptation pleine et entière des présentes
        CGU.
      </p>

      <h2>2. Accès au service</h2>
      <p>
        L'inscription est ouverte à toute personne physique majeure ou personne morale disposant de la capacité
        juridique de contracter. La création d'un compte peut se faire par email et mot de passe ou via un
        fournisseur d'identité tiers (Google, Discord, Twitch). L'utilisateur s'engage à fournir des informations
        exactes et à les maintenir à jour.
      </p>

      <h2>3. Comptes Éditeur (Placements)</h2>
      <p>
        Un utilisateur souhaitant monétiser une audience crée un ou plusieurs « Placements » (serveur de jeu,
        site, application, serveur Discord). Chaque Placement reçoit une clé API personnelle et confidentielle
        permettant l'intégration technique avec WeeAds. L'utilisateur est seul responsable de la confidentialité
        de sa clé API et de toute activité réalisée avec celle-ci.
      </p>
      <p>
        Les revenus générés par un Placement dépendent du volume d'impressions et de clics légitimes constatés,
        multipliés par le taux de rémunération applicable et le multiplicateur de <strong>boost</strong> du
        Placement (voir article 6). WeeAds se réserve le droit de suspendre un Placement en cas de trafic frauduleux
        ou de comportement anormal détecté par ses systèmes anti-fraude.
      </p>

      <h2>4. Comptes Annonceur (Campagnes)</h2>
      <p>
        Un utilisateur souhaitant diffuser de la publicité crée une ou plusieurs campagnes, dans l'un des formats
        proposés (texte, bannière image, vidéo, offre récompensée). Chaque campagne est soumise à une
        vérification de conformité avant diffusion, conformément à la{' '}
        <a href="/legal/contenu-publicitaire">politique de contenu publicitaire</a>. WeeAds se réserve le droit de
        refuser ou de retirer toute campagne ne respectant pas cette politique, sans préavis en cas d'urgence.
      </p>

      <h2>5. Comportements interdits</h2>
      <ul>
        <li>Générer artificiellement des impressions ou des clics (bots, scripts, incitation au clic).</li>
        <li>Usurper l'identité d'un tiers ou fournir de fausses informations lors de l'inscription.</li>
        <li>Tenter d'accéder sans autorisation aux systèmes, comptes ou données d'WeeAds ou d'autres utilisateurs.</li>
        <li>Détourner l'API ou les webhooks à des fins autres que l'intégration légitime des campagnes.</li>
        <li>Diffuser un contenu publicitaire illicite, trompeur ou contraire à la politique de contenu.</li>
      </ul>

      <h2>6. Boost de rémunération</h2>
      <p>
        WeeAds propose un système de multiplicateur de rémunération (« Boost ») calculé automatiquement et
        périodiquement à partir de critères objectifs et transparents : performance relative (taux de clic),
        régularité d'activité, volume d'impressions généré, ancienneté et parrainages actifs. Le détail du calcul
        est consultable à tout moment dans le tableau de bord de l'utilisateur. WeeAds se réserve le droit de faire
        évoluer la pondération de ces critères, avec information préalable des utilisateurs concernés.
      </p>

      <h2>7. Suspension et résiliation</h2>
      <p>
        WeeAds peut suspendre ou résilier un compte en cas de manquement grave aux présentes CGU, notamment en cas
        de fraude avérée. L'utilisateur peut à tout moment supprimer son compte depuis les paramètres de son
        tableau de bord, sous réserve du règlement des sommes dues.
      </p>

      <h2>8. Limitation de responsabilité</h2>
      <p>
        WeeAds agit en tant qu'intermédiaire technique et ne garantit pas un niveau de revenu minimum pour les
        éditeurs, ni un niveau de performance minimum pour les annonceurs. WeeAds met en œuvre des moyens
        raisonnables pour assurer la disponibilité et la sécurité du service, sans garantie de résultat.
      </p>

      <h2>9. Droit applicable</h2>
      <p>
        Les présentes CGU sont soumises au droit français. Tout litige relatif à leur interprétation ou leur
        exécution relève de la compétence des tribunaux français, sauf disposition d'ordre public contraire.
      </p>
    </>
  )
}
