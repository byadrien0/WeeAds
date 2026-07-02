export const metadata = { title: 'Politique de contenu publicitaire' }

export default function ContenuPublicitairePage() {
  return (
    <>
      <h1>Politique de contenu publicitaire</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <p>
        Toute campagne diffusée sur Adnow doit respecter les règles suivantes. Le non-respect de cette politique
        entraîne le refus ou le retrait immédiat de la campagne, sans remboursement du budget déjà consommé.
      </p>

      <h2>1. Contenus strictement interdits</h2>
      <ul>
        <li>Contenu illégal, haineux, discriminatoire, violent ou incitant à la haine.</li>
        <li>Contenu pour adultes, pornographique ou à caractère sexuel explicite.</li>
        <li>Jeux d'argent et paris en ligne non licenciés dans les pays ciblés.</li>
        <li>Cheats, hacks, triche en jeu vidéo, ou contournement de systèmes anti-triche.</li>
        <li>Cryptomonnaies, NFT ou produits financiers à haut risque sans mentions légales requises.</li>
        <li>Logiciels malveillants, générateurs de clés, contenu piraté.</li>
        <li>Phishing, usurpation d'identité de marque, contenu trompeur sur le prix ou la nature d'une offre.</li>
        <li>Publicité ciblant spécifiquement des mineurs pour des produits qui leur sont interdits.</li>
      </ul>

      <h2>2. Exigences de qualité</h2>
      <ul>
        <li>Le texte et les visuels doivent correspondre fidèlement à la landing page de destination.</li>
        <li>L'URL de destination doit être accessible, sécurisée (HTTPS) et sans redirection abusive.</li>
        <li>Les visuels doivent respecter les formats techniques recommandés (résolution, poids, durée pour la vidéo).</li>
      </ul>

      <h2>3. Modération</h2>
      <p>
        Chaque campagne passe par une revue avant diffusion (automatisée et, en cas de doute, manuelle par
        l'équipe Adnow). Adnow peut également retirer une campagne déjà active si un signalement ou une analyse
        ultérieure révèle un manquement à la présente politique.
      </p>

      <h2>4. Signalement</h2>
      <p>
        Tout éditeur ou utilisateur peut signaler une campagne suspecte depuis son tableau de bord ou par email à{' '}
        <a href="mailto:abuse@adnow.online">abuse@adnow.online</a>.
      </p>
    </>
  )
}
