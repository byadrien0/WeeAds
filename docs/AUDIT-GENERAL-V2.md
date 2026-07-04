# Adnow — Audit général v2 (juillet 2026)

> Audit de l'état **réel** du code après la Phase 1 (wallet unifié, split des espaces,
> anti-fraude, 2FA/KYC, rapports) et le pont LaunchAura. Chaque constat ci-dessous a été
> vérifié dans le code (fichier cité). Complète `AUDIT-STRATEGIQUE.md` (vision produit) ;
> celui-ci est opérationnel : bugs, dettes, modifications, ajouts, suppressions.
>
> **✅ Lots 1 à 5 livrés le 3 juillet 2026** (commit unique). Seul reste F5 (multi-créas +
> A/B), reporté à un lot dédié car il impose une refonte lourde du wizard — le modèle
> `CampaignCreative` le supporte déjà, la dette est isolée.

**Priorités** : 🔴 corriger vite · 🟡 recommandé · ⚪ optionnel

---

## 1. État des lieux

Le périmètre est solide : 34 routes API, 43 pages, wallet unifié annonceur, pipeline
d'impressions batché avec garde-budget, quarantaine anti-fraude, 2FA/KYC/vérif email,
rapports + CSV, pont launcher signé HMAC, catalogue de 12 intégrations. Les problèmes
restants sont des **trous de cohérence** entre ce que le produit promet et ce que le
code fait, plus quelques dettes d'hygiène.

---

## 2. 🔴 Problèmes trouvés (bugs / incohérences vérifiés)

### 2.1 ✅ Clics CPC : ni garde-budget, ni quarantaine, ni clôture
`src/app/r/[code]/route.ts` crédite chaque clic CPC immédiatement :
- la dépense peut **dépasser le budget** (aucun `Math.min(budget restant)`) ;
- la campagne n'est jamais passée à `COMPLETED` quand le budget est épuisé par des clics ;
- les gains de clics ignorent la **quarantaine** (`isQuarantined`), alors que les
  impressions la respectent — un fraudeur signalé peut encore encaisser via les clics ;
- un clic sur campagne `PAUSED` est accepté (redirect OK, c'est voulu) mais **facturé**.

**Fix** : reprendre la même logique que `/api/v1/impressions` (cap au budget restant,
passage COMPLETED, quarantaine, pas de facturation si PAUSED).

### 2.2 ✅ Budget prisonnier : aucune annulation de campagne
`/api/campaigns/[id]` ne propose que `pause`/`resume`. Le budget réservé à la soumission
n'est remboursé **que** si un modérateur rejette. Un annonceur qui abandonne une campagne
PAUSED ne récupère jamais son solde non dépensé → argent bloqué à vie, réclamations
support garanties.

**Fix** : action `cancel` (statuts DRAFT/PAUSED/ACTIVE) → statut `COMPLETED` (ou nouveau
`CANCELLED`), écriture `CAMPAIGN_REFUND` de `budgetCents - spentCents` vers le wallet.

### 2.3 ✅ Table `RateLimit` sans purge : croissance non bornée
Chaque clé de rate-limit **et chaque nonce launcher** (`lnonce:*`, un par impression
launcher !) crée une ligne permanente. À volume réel, la table explose et ralentit
l'authentification API (elle est sur le chemin chaud).

**Fix** : purge dans `/api/cron/fraud` — `deleteMany({ windowStart: { lt: il y a 48h } })`
(les nonces n'ont besoin de vivre que le TTL du jeton, 3 min).

### 2.4 ✅ `dailyCapCents` : accepté mais jamais appliqué
Le wizard promet un « plafond journalier », la validation l'accepte, la base le stocke…
et ni le serving ni l'ingestion ne le lisent. **Promesse produit mensongère.**

**Fix** (au choix) : l'implémenter (comparer la dépense du jour via `DailyStat`/somme
d'impressions du jour dans `/api/v1/impressions`) — ou le retirer du wizard tant que
non implémenté. Recommandé : l'implémenter, c'est ~20 lignes dans le pipeline.

### 2.5 ✅ SDK JS fantôme
`/plateformes/site-web` documente `<script src="…/sdk/adnow.js">` — **le fichier
n'existe pas** (`public/sdk/` absent). Un éditeur qui suit le guide obtient un 404.

**Fix** : livrer un SDK minimal réel (fetch campagnes + rendu native/bannière + report
impressions batché, ~150 lignes vanilla, servi statiquement) ; à défaut, requalifier la
fiche en « bêta » avec l'intégration API REST.

### 2.6 ✅ `scripts/recompute-boost.js` n'appelle que 2 crons sur 4
Le script boucle sur `boost` + `commissions` mais pas `stats` ni `fraud`. Quiconque suit
le README croit avoir tout branché : les rapports restent vides et les quarantaines ne
se libèrent jamais.

**Fix** : ajouter les 4 routes au script (et le renommer `run-crons.js`).

---

## 3. 🔧 Modifications proposées (existant à améliorer)

| # | Modification | Détail | Priorité |
|---|---|---|---|
| M1 | **Cloche de notifications** dans la topbar | Il n'y a aucune cloche ; les notifications ne sont visibles que via une page dédiée que rien ne signale. Cloche + badge non-lus + panneau déroulant dans `DashboardTopbar` (les 2 espaces). | 🟡 |
| M2 | **Invalidation du cache serving** | Le cache 60 s de `/api/v1/campaigns` sert des campagnes déjà mises en pause/rejetées pendant 1 min. Acceptable, mais un « version bump » global (variable module incrémentée par les routes de modération/pause) le rendrait instantané pour ~10 lignes. | ⚪ |
| M3 | **2FA obligatoire pour le staff** | Prévu dans l'audit v1, non appliqué : un `requireStaff` devrait refuser l'accès admin si `totpEnabled=false`. | 🟡 |
| M4 | **CSP sans `unsafe-inline`** | `next.config.mjs` autorise `script-src 'unsafe-inline'` — passer aux nonces Next (ou au minimum le documenter comme dette). | ⚪ |
| M5 | **Format OFFER honnête** | Le format « offre récompensée » est proposé au wizard mais aucun mécanisme de récompense/postback n'existe. Le marquer « bientôt » dans le wizard tant que les postbacks S2S (F3) ne sont pas livrés. | 🟡 |
| M6 | **Facture PDF par dépôt** | La facturation liste les dépôts mais ne génère aucune facture téléchargeable — attendu par tout annonceur pro (et obligation comptable). | 🟡 |
| M7 | **Emails transactionnels étendus** | `sendMail` ne sert qu'à la vérification. Ajouter : retrait traité, campagne approuvée/refusée, gains hebdo (« moment de paie » — le plus partageable). | 🟡 |

## 4. ✨ Nouvelles fonctionnalités proposées

| # | Fonctionnalité | Pourquoi | Priorité |
|---|---|---|---|
| F1 | **Annulation de campagne + remboursement** | Corrige 2.2 ; parcours annonceur complet. | 🔴 |
| F2 | **SDK JS réel** (`public/sdk/adnow.js`) | Corrige 2.5 ; débloque tout le segment sites web, le 2e plus gros inventaire. | 🔴 |
| F3 | **Postbacks de conversion S2S** | URL signée que l'annonceur appelle à la conversion → ROAS mesurable → budgets supérieurs ; rend le format OFFER réel. | 🟡 |
| F4 | **Auto-fill éditeur** | Règles « accepte tout ≥ X € CPM sauf catégories Y » → inventaire toujours rempli, revenu passif réel (différenciateur clé vs concurrents). | 🟡 |
| F5 | **A/B de créas** | Plusieurs créas par campagne avec rotation et bascule auto vers la gagnante (le modèle `CampaignCreative` le permet déjà). | 🟡 |
| F6 | **Ciblage horaire** | Champ `scheduleHours` (JSON) + filtre au serving — promis dans l'audit v1, simple à livrer. | ⚪ |
| F7 | **Page `/transparence` (DSA)** | Obligation légale UE réelle pour une régie : registre public des annonceurs actifs + politique de modération. | 🟡 |
| F8 | **Score qualité placement** | Exposer côté marketplace annonceur : CTR historique, ancienneté, signaux fraude → confiance et enchères mieux placées. | ⚪ |

## 5. 🗑️ Suppressions proposées

| # | Suppression | Justification | Priorité |
|---|---|---|---|
| S1 | Page `/dashboard/developpeurs` | Simple tableau des clés API — **doublon** de ce qu'affiche déjà chaque page placement (préfixe + régénération + snippet). Rediriger vers `/developpeurs` (docs) et retirer l'entrée sidebar. | 🟡 |
| S2 | Entrée sidebar « Notifications » | Une fois la cloche topbar livrée (M1), la page dédiée devient inutile — la supprimer ou la garder comme archive accessible depuis le panneau uniquement. | ⚪ |
| S3 | Classes CSS orphelines | `.text-gradient` et `.highlight-lilac` : **0 usage** dans le code (vérifié) — supprimer de `globals.css`. | ⚪ |
| S4 | Branche legacy du webhook Stripe | Le flux « paiement direct de campagne » (metadata `campaignId`) ne sert plus que d'éventuelles sessions antérieures à l'unification du wallet. À dater : supprimable après 30 jours sans occurrence. | ⚪ |
| S5 | Champ « plafond journalier » du wizard | **Seulement si** l'option « implémenter » de 2.4 est refusée — ne jamais afficher une option sans effet. | 🔴 (l'un ou l'autre) |

---

## 6. Ordre d'exécution recommandé

1. **Correctifs de cohérence** (une demi-journée) : 2.1 CPC, 2.3 purge RateLimit,
   2.4 dailyCap (implémentation), 2.6 script crons, S3 CSS mort.
2. **Parcours annonceur complet** : F1 annulation + M6 factures PDF + M5 OFFER masqué.
3. **Inventaire web** : F2 SDK JS réel (puis mettre à jour la fiche /plateformes).
4. **Confiance & rétention** : M1 cloche, M7 emails, M3 2FA staff, F7 transparence DSA.
5. **Croissance** : F3 postbacks, F4 auto-fill, F5 A/B, F8 score qualité.

*Chaque chantier livré : mettre à jour ce fichier (statut + date + commit).*
