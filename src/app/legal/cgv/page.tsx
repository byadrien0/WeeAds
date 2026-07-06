export const metadata = { title: 'Conditions générales de vente' }

export default function CgvPage() {
  return (
    <>
      <h1>Conditions générales de vente</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <h2>1. Champ d'application</h2>
      <p>
        Les présentes conditions générales de vente (« CGV ») s'appliquent à tout achat de campagne publicitaire
        réalisé par un Annonceur sur la plateforme WeeAds. Elles complètent les{' '}
        <a href="/legal/cgu">conditions générales d'utilisation</a>.
      </p>

      <h2>2. Tarification</h2>
      <p>
        Les campagnes sont facturées selon deux modèles au choix de l'Annonceur :
      </p>
      <ul>
        <li><strong>CPM</strong> (coût pour mille impressions) : facturation au nombre d'affichages de la campagne.</li>
        <li><strong>CPC</strong> (coût par clic) : facturation au nombre de clics légitimes générés vers l'URL de destination.</li>
      </ul>
      <p>
        L'Annonceur définit un budget total et, le cas échéant, un plafond de dépense journalier. La diffusion de
        la campagne s'arrête automatiquement lorsque le budget est épuisé ou à la date de fin programmée.
      </p>

      <h2>3. Paiement</h2>
      <p>
        Le paiement s'effectue en ligne par carte bancaire via notre prestataire de paiement Stripe, au moment de
        la création ou du rechargement d'une campagne. Les données bancaires ne transitent jamais par les serveurs
        d'WeeAds et sont traitées exclusivement par Stripe, certifié PCI-DSS.
      </p>

      <h2>4. Validation et diffusion des campagnes</h2>
      <p>
        Toute campagne est soumise à une revue de conformité (automatisée et/ou manuelle) avant passage au statut
        « active ». WeeAds se réserve le droit de refuser une campagne non conforme à la{' '}
        <a href="/legal/contenu-publicitaire">politique de contenu publicitaire</a>, auquel cas les sommes déjà
        engagées sont intégralement remboursées.
      </p>

      <h2>5. Facturation</h2>
      <p>
        Une facture est générée automatiquement pour chaque paiement et disponible dans l'espace « Facturation »
        du tableau de bord Annonceur.
      </p>

      <h2>6. Remboursement</h2>
      <p>
        Le solde non consommé d'une campagne (budget restant non dépensé en impressions ou clics légitimes) peut
        faire l'objet d'une demande de remboursement depuis le tableau de bord, dans un délai de 14 jours suivant
        la fin ou l'arrêt de la campagne. Les impressions et clics déjà comptabilisés ne sont pas remboursables.
      </p>

      <h2>7. Droit de rétractation</h2>
      <p>
        Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation ne s'applique pas
        aux contenus numériques et services pleinement exécutés avant la fin du délai de rétractation avec
        l'accord préalable exprès du consommateur, ce que l'Annonceur reconnaît en lançant sa campagne.
      </p>
    </>
  )
}
