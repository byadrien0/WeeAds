export const metadata = { title: "Charte du programme d'affiliation" }

export default function AffiliationLegalPage() {
  return (
    <>
      <h1>Charte du programme d'affiliation</h1>
      <p className="legal-updated">Dernière mise à jour : à compléter lors de la mise en production</p>

      <h2>1. Principe</h2>
      <p>
        Tout utilisateur WeeAds dispose d'un lien de parrainage unique. Lorsqu'une personne crée un compte via ce
        lien (ou saisit le code de parrainage à l'inscription), elle devient un « filleul » rattaché au
        parrain de façon permanente.
      </p>

      <h2>2. Commissions</h2>
      <p>
        Le parrain perçoit une commission calculée sur l'activité de son filleul pendant une durée de 12 mois à
        compter de l'inscription :
      </p>
      <ul>
        <li>Si le filleul est éditeur : une commission réseau sur ses gains publicitaires, financée par la marge d'WeeAds — <strong>elle n'est jamais déduite des gains du filleul</strong>.</li>
        <li>Si le filleul est annonceur : une commission sur les dépenses publicitaires engagées, financée également par la marge d'WeeAds.</li>
      </ul>
      <p>
        Le taux de commission applicable est affiché dans l'espace « Affiliation » du tableau de bord et peut
        varier selon le palier de boost du parrain.
      </p>

      <h2>3. Versement</h2>
      <p>
        Les commissions sont créditées sur le portefeuille WeeAds du parrain au fil de l'eau et peuvent être
        retirées selon les mêmes modalités que les gains éditeur (voir tableau de bord — Portefeuille).
      </p>

      <h2>4. Comportements interdits</h2>
      <ul>
        <li>Auto-parrainage (création de comptes multiples pour se parrainer soi-même).</li>
        <li>Achat de trafic ou incitation frauduleuse à l'inscription.</li>
        <li>Utilisation de spam ou de publicité trompeuse pour promouvoir son lien de parrainage.</li>
      </ul>
      <p>
        Tout manquement constaté entraîne l'annulation des commissions concernées et peut entraîner la suspension
        du compte, sans préjudice d'éventuelles poursuites.
      </p>

      <h2>5. Modification du programme</h2>
      <p>
        WeeAds peut faire évoluer les taux et modalités du programme d'affiliation à tout moment, avec effet pour
        les nouveaux filleuls uniquement, sauf modification défavorable substantielle notifiée avec un préavis
        raisonnable.
      </p>
    </>
  )
}
