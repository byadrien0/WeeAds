export const metadata = { title: 'Politique de confidentialité' }

export default function ConfidentialitePage() {
  return (
    <>
      <h1>Politique de confidentialité</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <p>
        Adnow attache une importance particulière à la protection des données personnelles de ses utilisateurs,
        conformément au Règlement (UE) 2016/679 (« RGPD ») et à la loi Informatique et Libertés modifiée.
      </p>

      <h2>1. Responsable de traitement</h2>
      <p>
        Le responsable du traitement des données est <span className="placeholder">Raison sociale à compléter</span>,
        contact : <a href="mailto:privacy@adnow.online">privacy@adnow.online</a>.
      </p>

      <h2>2. Données collectées</h2>
      <ul>
        <li><strong>Compte :</strong> nom, email, mot de passe (haché), avatar, identifiants OAuth (Discord, Google, Twitch).</li>
        <li><strong>Placements :</strong> nom, type, catégorie, métadonnées techniques (adresse IP de serveur, version, identifiant Discord).</li>
        <li><strong>Facturation :</strong> historique de paiement, informations transmises à Stripe (Adnow ne stocke jamais de numéro de carte bancaire).</li>
        <li><strong>Mesure d'audience :</strong> impressions et clics associés à un identifiant pseudonymisé (haché) et, pour les clics, une adresse IP tronquée/hachée à des fins de lutte anti-fraude.</li>
        <li><strong>Technique :</strong> journaux de connexion, user-agent, données de sécurité (tentatives de connexion).</li>
      </ul>

      <h2>3. Finalités et bases légales</h2>
      <ul>
        <li>Exécution du contrat (fourniture du service, calcul des rémunérations) — art. 6.1.b RGPD.</li>
        <li>Intérêt légitime (sécurité, lutte anti-fraude, amélioration du service) — art. 6.1.f RGPD.</li>
        <li>Obligation légale (facturation, conservation comptable) — art. 6.1.c RGPD.</li>
        <li>Consentement (cookies non essentiels, communications marketing) — art. 6.1.a RGPD, voir <a href="/legal/cookies">politique de cookies</a>.</li>
      </ul>

      <h2>4. Durée de conservation</h2>
      <p>
        Les données de compte sont conservées pendant la durée de la relation contractuelle, augmentée des durées
        de prescription légale applicables. Les données de mesure d'audience (impressions/clics) sont conservées
        24 mois à des fins statistiques puis anonymisées ou supprimées. Les données de facturation sont conservées
        10 ans conformément aux obligations comptables.
      </p>

      <h2>5. Destinataires</h2>
      <p>
        Les données sont traitées par les équipes d'Adnow et par ses sous-traitants strictement nécessaires au
        fonctionnement du service : hébergeur, prestataire de paiement (Stripe), prestataire d'envoi d'emails.
        Ces sous-traitants sont contractuellement tenus à des obligations de sécurité et de confidentialité
        équivalentes.
      </p>

      <h2>6. Vos droits</h2>
      <p>
        Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de
        portabilité et d'opposition sur vos données, ainsi que du droit de définir des directives relatives à leur
        sort après votre décès. Vous pouvez exercer ces droits en écrivant à{' '}
        <a href="mailto:privacy@adnow.online">privacy@adnow.online</a>. Vous disposez également du droit
        d'introduire une réclamation auprès de la CNIL (www.cnil.fr).
      </p>

      <h2>7. Sécurité</h2>
      <p>
        Adnow met en œuvre des mesures techniques et organisationnelles appropriées : mots de passe hachés
        (bcrypt), chiffrement des secrets sensibles (AES-256-GCM), hachage des identifiants de clic/impression,
        contrôle d'accès basé sur les rôles, journalisation des actions d'administration.
      </p>

      <h2>8. Transferts hors UE</h2>
      <p>
        Certains sous-traitants (ex. fournisseurs d'authentification, hébergement) peuvent traiter des données en
        dehors de l'Union européenne. Dans ce cas, Adnow s'assure de l'existence de garanties appropriées
        (clauses contractuelles types de la Commission européenne, décision d'adéquation).
      </p>
    </>
  )
}
