# Adnow — Audit stratégique & plan de restructuration intégrale

> Version 1.0 — juillet 2026. Document de référence produit/tech.
> Objectif : faire d'Adnow la régie publicitaire de référence pour les écosystèmes gaming
> et communautaires, capable de rivaliser avec les acteurs majeurs (Google AdSense/AdMob,
> Unity Ads, Instreamly, Anzu, Adverty, OfferToro) sur son segment.

**Légende priorités** : 🔴 Essentielle · 🟡 Recommandée · ⚪ Optionnelle

---

## 1. Résumé exécutif

Adnow dispose aujourd'hui d'une base saine : modèle de données propre (ledger comptable,
boost, affiliation, modération), sécurité sérieuse (clés hashées, secrets chiffrés,
rate-limiting, HMAC), design system moderne et différenciant, et un positionnement unique —
**la pub native dans les espaces que les régies classiques ne savent pas servir** (serveurs
de jeux, Discord, launchers, apps communautaires).

Les trois faiblesses structurelles à corriger pour changer de catégorie :

1. **Comptabilité annonceur fragmentée** — le paiement campagne par campagne (`Purchase`)
   empêche le réachat fluide et la montée en gamme. Il faut un **portefeuille annonceur
   unifié** (crédit prépayé + auto-recharge), comme toutes les grandes régies.
2. **Pipeline d'événements non scalable** — chaque impression écrit une ligne en base et
   les dashboards recalculent à la volée. Au-delà de ~1M impressions/jour, tout ralentit.
   Il faut **ingestion par lots + agrégats précalculés**.
3. **Confiance insuffisamment outillée** — pas d'anti-fraude systématique, pas de KYC,
   pas de 2FA, pas de mesure de viewability. Sur une plateforme qui manipule de l'argent,
   c'est le plafond de verre de la croissance.

Le reste de ce document détaille : l'audit fonctionnalité par fonctionnalité (§2),
les nouvelles capacités à construire (§3), la refonte de l'architecture du site (§4),
les parcours utilisateurs (§5), la performance (§6), la sécurité/conformité (§7)
et la feuille de route priorisée (§8).

---

## 2. Audit des fonctionnalités existantes

### 2.1 Vue d'ensemble des verdicts

| Fonctionnalité | Verdict | Priorité chantier |
|---|---|---|
| Landing + pages marketing | ✅ Conserver (refonte 07/2026) | — |
| Page /tarifs | 🔧 Améliorer (calculateur interactif) | 🟡 |
| Portail /developpeurs | 🔧 Améliorer (portail docs OpenAPI) | 🟡 |
| Pages légales ×7 | ✅ Conserver + compléter (DSA) | 🔴 |
| Auth (credentials + OAuth ×3) | 🔧 Améliorer (2FA, vérif email bloquante) | 🔴 |
| Placements (CRUD + clé API) | 🔧 Améliorer (wizard live-test, santé) | 🔴 |
| Marketplace de campagnes | 🔧 Améliorer (filtres, eCPM, auto-fill) | 🟡 |
| Boost de rémunération | ✅ Conserver + transparence graphique | 🟡 |
| Affiliation (5%/5%) | ✅ Conserver + stats et kit promo | 🟡 |
| Portefeuille + retraits | 🔧 Améliorer (KYC, factures PDF, export) | 🔴 |
| Paiement campagne (`Purchase`) | 🔀 **Fusionner** dans le wallet unifié | 🔴 |
| Notifications (page dédiée) | 🔀 **Fusionner** en inbox topbar | ⚪ |
| Création de campagne (wizard) | 🔧 Améliorer (préviews, A/B, ciblage) | 🔴 |
| Clés API dans /dashboard/developpeurs | 📦 **Déplacer** vers chaque placement | ⚪ |
| Admin modération | 🔧 Améliorer (motifs standardisés, préview) | 🟡 |
| Admin utilisateurs/placements/retraits | ✅ Conserver + outillage batch | 🟡 |
| Journal d'audit | ✅ Conserver | — |
| Feature flags | ✅ Conserver | — |
| API v1 (ping/campaigns/impressions) | 🔧 Améliorer (batch, clicks, conversions, OpenAPI) | 🔴 |
| Rate limiting en base | 🔧 Améliorer (Redis quand le volume l'exige) | 🟡 |
| Cron boost/commissions | ✅ Conserver (jobs idempotents) | — |
| Type de placement `OTHER` | ✅ Conserver + taxonomie enrichie | 🟡 |

Aucune fonctionnalité existante ne mérite une **suppression** sèche : le périmètre actuel
est cohérent. Les gains viennent de fusions (comptabilité), d'approfondissements et d'ajouts.

### 2.2 Détail des décisions structurantes

#### a) Fusion `Purchase` → Wallet annonceur unifié — 🔴 Essentielle

- **Constat** : aujourd'hui l'annonceur paie chaque campagne individuellement via Stripe
  Checkout (`Purchase`), tandis que l'éditeur a un vrai portefeuille (`Wallet` +
  `LedgerEntry`). Deux systèmes comptables coexistent.
- **Décision** : un seul portefeuille par utilisateur, crédité par Stripe (montant libre,
  auto-recharge optionnelle), débité par la consommation réelle des campagnes
  (`CAMPAIGN_SPEND` existe déjà dans `LedgerType`).
- **Bénéfices** : réachat sans friction (le levier n°1 de LTV), budgets modifiables à chaud,
  remboursements = simples écritures, une seule source de vérité comptable, factures
  consolidées mensuelles.
- **Fonctionnement cible** : page `/dashboard/facturation` (crédit, auto-recharge, factures
  PDF, consommation par campagne). `Purchase` devient une simple trace des recharges Stripe.
- **Impact perf** : neutre. Impact code : migration douce (garder `Purchase` comme historique).

#### b) Wizard d'intégration placement avec test en direct — 🔴 Essentielle

- **Constat** : l'activation d'un placement est le moment de vérité de l'éditeur ;
  aujourd'hui il reçoit une clé API et se débrouille.
- **Décision** : wizard par plateforme (plugin Minecraft, bot Discord, snippet JS, SDK)
  avec écran « en attente de ton premier ping… » qui passe au vert en temps réel dès que
  `/v1/ping` reçoit la clé (pattern Stripe/Segment).
- **Bénéfices** : taux d'activation en forte hausse (c'est LA métrique du funnel éditeur),
  moins de support.
- **Impact perf** : négligeable (polling léger ou SSE).

#### c) Création de campagne : préviews, multi-créas, ciblage — 🔴 Essentielle

- **Constat** : le wizard actuel couvre le minimum (type, budget, enchère, message).
- **Décision** : refonte en 5 étapes — objectif → créas (plusieurs par campagne, préview
  fidèle par plateforme : rendu chat Minecraft, embed Discord, bannière web) → ciblage
  (plateformes, catégories, pays, langues, plages horaires, fréquence capping, exclusions)
  → budget & enchère (CPM/CPC + pacing journalier) → récapitulatif.
- **Bénéfices** : campagnes mieux construites = meilleur CTR = éditeurs mieux payés =
  boucle vertueuse du réseau.
- **Impact perf** : le ciblage étendu se précalcule à la jointure campagne↔placement
  (table `CampaignPlacement`), pas au serving.

#### d) Notifications → inbox unifiée — ⚪ Optionnelle

Page dédiée peu visitée. Fusionner en cloche topbar avec panneau déroulant + préférences
email digest dans `/dashboard/parametres`. Supprime une entrée de navigation.

#### e) Clés API → déplacées dans chaque placement — ⚪ Optionnelle

La clé appartient conceptuellement au placement (c'est déjà le cas en base). La page
`/dashboard/developpeurs` devient « Intégrations » : docs contextuelles, webhooks, logs
d'appels API récents par placement.

---

## 3. Nouvelles fonctionnalités

### 3.1 Formats publicitaires (objectif : la palette la plus large du marché gaming)

| Format | Fonctionnement | Priorité |
|---|---|---|
| **Texte** (existant) | Chat serveur, salon Discord, notification | — |
| **Bannière** (existant) | Image statique site/app/launcher | — |
| **Vidéo** (existant) | Pré-roll/interstitiel court | — |
| **Offre récompensée** (existant) | Récompense in-game contre interaction | — |
| **Native in-feed** | Bloc stylé aux couleurs du site hôte, rendu par le SDK JS | 🔴 |
| **Interstitiel plein écran** | Entre deux parties/écrans, fréquence cappée | 🔴 |
| **Vidéo récompensée** | Le standard n°1 de la monétisation mobile/jeux | 🔴 |
| **Panneau in-game 3D** | Texture billboard dans le monde de jeu (Minecraft pancartes, FiveM panneaux routiers) — inventaire unique qu'aucune grande régie ne sert | 🟡 |
| **Overlay stream** | Bandeau/lower-third pour OBS/Twitch (terrain d'Instreamly) | 🟡 |
| **Audio** | Spot court dans lobbies vocaux, radios FiveM, musiques d'attente | 🟡 |
| **Sponsoring flat** | L'annonceur réserve 100% d'un placement sur une période à prix fixe (deal direct, escrow Adnow) | 🟡 |
| **Playable ad** | Mini-démo HTML5 interactive | ⚪ |
| **Product placement virtuel** | Skin/objet/cosmétique sponsorisé in-game | ⚪ |

Chaque format = un `CampaignType` + un schéma de créa validé (Zod) + un gabarit de préview
+ des règles de modération spécifiques. L'architecture `CampaignCreative` actuelle supporte
cette extension sans refonte.

### 3.2 Plateformes & SDK (objectif : « si ça affiche des pixels, Adnow peut le monétiser »)

| Intégration | Détail | Priorité |
|---|---|---|
| Plugin Minecraft officiel (open-source) | Spigot/Paper + Fabric/Forge, config 1 clé | 🔴 |
| Bot Discord officiel | Slash-commands, choix des salons, opt-out par rôle | 🔴 |
| SDK JavaScript web | `<script>` 3 Ko, formats native/bannière/interstitiel | 🔴 |
| SDK REST générique (existant) | Enrichir : batch, clicks, conversions | 🔴 |
| **SDK LaunchAura** | Intégration native dans les launchers LaunchAura : des milliers de placements en 1 clic — synergie exclusive de l'écosystème | 🔴 |
| SDK Unity / Unreal / Godot | C#/C++/GDScript, formats rewarded + interstitiel | 🟡 |
| SDK mobile iOS/Android | Après le web (App Store/Play policies à instruire) | 🟡 |
| Plugin WordPress | Le CMS de la moitié des sites gaming FR | 🟡 |
| Overlay OBS (browser source) | URL unique par streamer, formats overlay | 🟡 |
| Extension Twitch | Panneau + overlay interactif | ⚪ |
| Bot Telegram | Canaux/communautés | ⚪ |
| CTV (Android TV/Fire TV) | Long terme, exigences vidéo élevées | ⚪ |

Tous les SDK/plugins doivent être **open-source** (GitHub `byadrien0/adnow-*`) : confiance,
contributions, et canal d'acquisition développeurs.

### 3.3 Ciblage & segmentation

| Capacité | Fonctionnement | Priorité |
|---|---|---|
| Géo (pays) + langue | Résolution IP côté serving, stockée agrégée (RGPD) | 🔴 |
| Plages horaires + jours | Précalculé par timezone du placement | 🔴 |
| Fréquence capping | X affichages / joueur / 24h (hash pseudonyme, pas de PII) | 🔴 |
| Catégories & tags de placements | Taxonomie à 2 niveaux + tags libres modérés | 🔴 |
| Listes d'exclusion/inclusion | L'annonceur bannit ou sélectionne des placements précis | 🟡 |
| Tranches d'audience | Ciblage par taille (« serveurs 100–1000 joueurs/jour ») | 🟡 |
| Ciblage contextuel | Mots-clés du contenu de la page (SDK web) | ⚪ |
| Audiences first-party annonceur | Upload de listes hashées (retargeting) | ⚪ |

### 3.4 Optimisation, automatisation & intelligence

| Capacité | Fonctionnement | Bénéfice | Priorité |
|---|---|---|---|
| **Budget pacing** | Lissage de la dépense sur la journée/période | Pas de budget cramé en 1h | 🔴 |
| **A/B testing de créas** | Rotation équilibrée puis bascule auto vers la gagnante (bandit multi-bras simple) | +CTR sans effort annonceur | 🔴 |
| **Auto-fill éditeur** | Règles éditeur (« accepte tout ≥ 2€ CPM sauf catégorie X ») → adhésion automatique aux campagnes | Revenu passif réel, inventaire toujours rempli | 🔴 |
| Règles automatiques annonceur | « Si CTR < 0,2% après 10k imp. → pause » | Pilotage sans surveillance | 🟡 |
| Enchère automatique | Suggestion de CPM selon la demande par catégorie | Meilleur prix marché | 🟡 |
| Recommandations | « Ta campagne performe 3× mieux sur Discord : réalloue » | Optimisation guidée | 🟡 |
| Prédiction CTR (ML) | Score de compatibilité campagne↔placement | Matching intelligent | ⚪ |

### 3.5 Reporting & mesure

| Capacité | Détail | Priorité |
|---|---|---|
| Dashboards temps réel | Impressions/clics/CTR/dépense par heure, breakdown campagne × placement × créa × pays | 🔴 |
| Exports CSV + API reporting | Tout tableau exportable ; endpoint `/v1/reports` | 🔴 |
| **Conversions S2S (postbacks)** | L'annonceur notifie une conversion (achat, inscription) via URL de postback signée → ROAS mesurable → budgets supérieurs | 🔴 |
| Viewability | Heartbeat SDK : une impression compte si affichée ≥ 1s à l'écran | 🔴 |
| Pixel de conversion web | Fallback no-code du postback | 🟡 |
| Rapports programmés | Email hebdo PDF/CSV automatique | ⚪ |
| Attribution multi-touch | Long terme | ⚪ |

### 3.6 Confiance, anti-fraude & qualité (le fossé défensif)

| Capacité | Fonctionnement | Priorité |
|---|---|---|
| **Moteur anti-fraude v1** | Signaux : vélocité IP, empreinte device, ratio clics/imp. anormal, honeypots, heures impossibles. Score par placement ; gains suspects en **quarantaine 7 j** avant crédit | 🔴 |
| **KYC avant retrait** | Identité vérifiée (Stripe Identity) dès le 1er retrait ou > 100€ cumulés | 🔴 |
| Score de qualité placement | Public côté annonceurs : viewability, CTR historique, ancienneté, taux de fraude | 🟡 |
| Badge « Éditeur vérifié » | KYC + 90 j d'activité propre → boost de visibilité marketplace | 🟡 |
| Brand safety annonceur | Catégories de contenus exclues par défaut (violence, jeux d'argent…) | 🟡 |
| Transparence DSA | Registre public des annonceurs actifs (obligation UE) — voir §7 | 🔴 |

### 3.7 Croissance & communauté

| Capacité | Détail | Priorité |
|---|---|---|
| Gamification éditeur | Paliers Bronze→Diamant déjà dans le boost : les rendre visibles (badges profil, page publique) | 🟡 |
| Académie | Guides « monétiser son serveur Minecraft », SEO + activation | 🟡 |
| Blog / changelog | Preuve de vie du produit, SEO | 🟡 |
| Leaderboard mensuel (opt-in) | Top éditeurs par catégorie | ⚪ |
| Certification annonceur gaming | Mini-formation + badge | ⚪ |
| **Packs d'audience** (innovation) | Des éditeurs se regroupent (« 50 serveurs Minecraft FR = 200k joueurs ») et vendent un pack unique aux annonceurs — personne ne fait ça | ⚪ |

---

## 4. Restructuration de l'architecture du site

### 4.1 Site public

| Page | Décision | Rôle |
|---|---|---|
| `/` | Conserver | Vitrine dual-audience |
| `/editeurs`, `/annonceurs` | Conserver + calculateur de gains / simulateur de reach | Landing par persona |
| `/tarifs` | **Repenser** | Grille CPM indicative par plateforme + calculateur interactif + explication du 70/30 |
| `/affiliation` | Conserver (créée 07/2026) | Programme de parrainage |
| `/developpeurs` | **Repenser** | Portail docs : OpenAPI interactif, quickstarts par SDK, statut API |
| `/solutions/minecraft`, `/discord`, `/fivem`, `/sites-web`, `/apps` | **Créer** 🟡 | Landing SEO par plateforme : intégration en 5 min, formats supportés, témoignages, CPM moyens — le canal d'acquisition organique n°1 |
| `/contact` | **Créer** 🔴 | Support + demandes commerciales + obligation légale de contact effectif |
| `/faq` | **Créer** 🔴 | Déflection support : paiements, modération, intégrations, fiscalité |
| `/blog`, `/academie` | Créer 🟡 | Contenu/SEO (CMS léger : MDX dans le repo) |
| `/status` | Créer 🟡 | Statut API/serving public (confiance dev) |
| `/transparence` | Créer 🔴 (avec DSA, §7) | Registre public des annonceurs + politiques de modération |
| `/legal/*` | Conserver | + page sous-traitants RGPD |

### 4.2 Espace connecté — le changement majeur : **deux espaces par rôle**

**Constat** : un même dashboard mélange les besoins éditeur (placements, gains) et
annonceur (campagnes, dépenses). Les grandes plateformes séparent toujours ces contextes.

**Décision** 🔴 : un **switcher de contexte** en topbar (« Espace éditeur ⇄ Espace
annonceur »), même compte, deux navigations dédiées :

```
/dashboard (éditeur)                    /advertiser (annonceur)
├── Vue d'ensemble (gains, santé)       ├── Vue d'ensemble (dépense, perfs)
├── Placements (+ wizard live-test)     ├── Campagnes (+ wizard 5 étapes)
├── Marketplace des campagnes           ├── Audiences & ciblage        [créer 🟡]
├── Boost                               ├── Rapports                   [créer 🔴]
├── Rapports                [créer 🔴]  ├── Automatisations            [créer 🟡]
├── Portefeuille & retraits             ├── Facturation & crédit       [créer 🔴]
├── Affiliation                         └── Paramètres (partagés)
├── Intégrations (ex-developpeurs)
└── Paramètres (+ 2FA, sessions)
```

### 4.3 Admin — à compléter

| Page | Décision |
|---|---|
| Modération, utilisateurs, placements, retraits, audit, flags | Conserver |
| `/admin/fraude` | **Créer** 🔴 : alertes, quarantaines, patterns, actions en masse |
| `/admin/finance` | **Créer** 🟡 : GMV, marge nette, exposition (soldes dus), exports comptables |
| `/admin/support` | Créer 🟡 : tickets liés aux comptes (remplace l'email artisanal) |
| `/admin/contenu` | Créer ⚪ : publication blog/académie |

---

## 5. Parcours utilisateurs repensés

1. **Onboarding par rôle** 🔴 — à l'inscription : « Je veux monétiser » / « Je veux faire
   de la pub » / « Les deux » → checklist de première valeur (éditeur : créer un placement
   → brancher → premier ping vert → première campagne rejointe ; annonceur : créditer →
   créer → soumettre à modération). Objectif : time-to-value < 15 minutes.
2. **Activation placement live-test** 🔴 — voir §2.2.b.
3. **Création campagne guidée avec préviews** 🔴 — voir §2.2.c.
4. **Empty states orientés action** 🟡 — chaque page vide propose l'étape suivante.
5. **Moment de paie** 🟡 — notification + email « Tu as gagné X€ ce mois » avec breakdown ;
   c'est le moment le plus partageable du produit (capture d'écran → acquisition).

---

## 6. Performance & scalabilité

| Chantier | Problème | Solution | Priorité |
|---|---|---|---|
| **Ingestion des impressions** | 1 INSERT par impression = mur à ~1M/j | Endpoint batch `/v1/impressions` (jusqu'à 500/appel), écriture `createMany`, puis file Redis/QStash quand nécessaire | 🔴 |
| **Agrégats précalculés** | Dashboards = `COUNT(*)` à la volée | Table `DailyStat` (jour × campagne × placement × créa) alimentée par cron horaire ; les pages lisent l'agrégat | 🔴 |
| **Serving des campagnes** | Chaque poll interroge Postgres | Cache mémoire/edge 60 s par placement (`/v1/campaigns` quasi statique entre deux modifs) ; budget < 100 ms p95 | 🔴 |
| Partitionnement events | `Impression`/`Click` grossissent sans fin | Partitions mensuelles + purge/archivage S3 après agrégation (les agrégats restent) | 🟡 |
| ISR pages marketing | SSR inutile sur du contenu statique | `revalidate` 1h sur /, /solutions/*, /tarifs | 🟡 |
| Code-splitting admin | Recharts chargé partout | Import dynamique côté admin uniquement | 🟡 |
| Observabilité | Pas d'APM | Sentry + logs structurés + alertes sur p95 serving | 🟡 |
| Rate limiting | Table Postgres = 1 write/req | Migrer vers Redis (Upstash) au premier signe de contention | 🟡 |

---

## 7. Sécurité & conformité

| Chantier | Détail | Priorité |
|---|---|---|
| **2FA (TOTP)** | Obligatoire pour admin/modérateurs, proposé à tous (comptes = argent) | 🔴 |
| **KYC retraits** | Stripe Identity avant 1er paiement — anti-blanchiment + anti-fraude | 🔴 |
| **DSA (UE)** | Obligation légale réelle pour une régie opérant en Europe : registre public des pubs, motifs de modération notifiés, point de contact — page `/transparence` | 🔴 |
| Vérification email bloquante | Avant toute action financière | 🔴 |
| RGPD opérationnel | Export/suppression de compte self-service, registre sous-traitants | 🔴 |
| Scopes de clés API | Lecture seule vs report vs admin par clé | 🟡 |
| Rotation programmée des clés | Rappel + rotation sans coupure (2 clés actives) | 🟡 |
| Protection mineurs | Catégories de campagnes restreintes (les audiences gaming sont jeunes) — lié à brand safety | 🔴 |
| Sessions actives visibles | Liste + révocation dans paramètres | 🟡 |
| Pentest externe | Avant scale marketing | 🟡 |

---

## 8. Feuille de route priorisée

### Phase 1 — Fondations (0–30 j) : tout 🔴 qui débloque la confiance et la rétention
> ✅ **Phase 1 livrée intégralement le 2 juillet 2026.**
1. ✅ Wallet annonceur unifié + `/advertiser/facturation` (fusion `Purchase`)
2. ✅ Split espaces éditeur/annonceur + switcher
3. ✅ Batch impressions (500/appel) + table `DailyStat` + cache serving 60 s
4. ✅ Wizard placement live-test (attente du premier ping en temps réel)
5. ✅ Wizard campagne v2 (préviews Minecraft/Discord/web, ciblage géo/horaires/capping/plafond journalier)
6. ✅ 2FA TOTP + KYC retraits (>100 € cumulés) + vérification email bloquante
7. ✅ Pages `/contact` + `/faq`
8. ✅ Anti-fraude v1 (signaux vélocité + anomalie CTR, quarantaine 7 j, panel `/admin/fraude`)
9. ✅ Rapports + exports CSV (les deux espaces)

### Phase 2 — Différenciation (30–90 j)
Auto-fill éditeur · A/B créas · formats native/interstitiel/rewarded video · SDK JS v2 +
plugin Minecraft + bot Discord open-source · SDK LaunchAura · postbacks conversions ·
viewability · portail docs OpenAPI · `/solutions/*` · `/transparence` (DSA) · facturation
PDF · budget pacing · règles automatiques · score qualité placement

### Phase 3 — Leadership (90 j+)
Panneaux in-game 3D · overlay stream/OBS · audio · sponsoring flat avec escrow · SDK
Unity/mobile · enchères auto + ML matching · académie/blog · multi-devise · packs
d'audience · CTV

---

*Document maintenu dans `docs/AUDIT-STRATEGIQUE.md`. Chaque chantier livré doit mettre à
jour ce fichier (statut, date, lien PR).*
