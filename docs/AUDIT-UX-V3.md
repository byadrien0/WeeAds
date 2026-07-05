# Adnow — Audit UX & améliorations v3 (juillet 2026)

> Troisième audit, focalisé **expérience utilisateur, parcours, plateformes/applications
> et finitions produit**. Complète l'audit stratégique (vision) et l'audit général v2
> (cohérence technique, exécuté). Chaque constat marqué « vérifié » a été contrôlé dans
> le code le 3 juillet 2026 (15 vérifications). Périmètre : Adnow, avec une section pont
> LaunchAura.
>
> **Priorités** : 🔴 critique (bloque ou fait fuir) · 🟡 important · ⚪ finition
>
> **✅ Sprints 1, 2 et 3 (faisable) livrés le 3 juillet 2026.** Un seul chantier
> reporté et documenté : le **dark mode** — l'architecture de tokens est light-first
> et ~30 usages de couleurs codées en dur (`bg-white`, `text-deep`, `block-deep`,
> `bg-mint-soft`) ne basculent pas automatiquement ; le livrer sans une passe design
> dédiée donnerait un thème sombre aux contrastes cassés. À traiter comme chantier
> isolé. L'i18n anglais et le push mobile natif restent également hors périmètre
> immédiat (PWA installable livrée en revanche).

---

## 0. Résumé exécutif — le top 10

| # | Constat (vérifié) | Impact | Prio |
|---|---|---|---|
| 1 | **Aucun « mot de passe oublié »** — ni lien, ni page, ni route | Compte credentials perdu = argent inaccessible → tickets support ou churn définitif | 🔴 |
| 2 | **Aucune navigation mobile dans les dashboards** — sidebar `hidden md:flex`, rien en dessous de 900 px | Un éditeur gaming vit sur mobile ; aujourd'hui il ne peut PAS naviguer dans son dashboard au téléphone | 🔴 |
| 3 | **2FA sans codes de récupération** | Téléphone perdu = compte (et solde) définitivement bloqué ; risque de désactivation massive de la 2FA | 🔴 |
| 4 | **Aucune édition de campagne** — seuls pause/resume/cancel existent | Une faute de frappe dans un brouillon = annuler + tout recréer ; frustration majeure annonceur | 🔴 |
| 5 | **SEO technique inexistant** — pas de `sitemap.ts`, pas de `robots.ts`, pas d'image OG | Le canal d'acquisition organique (pages /plateformes, guides) est invisible pour Google | 🔴 |
| 6 | **Marketplace éditeur squelettique** (34 lignes) — pas de filtre, pas de tri, pas d'estimation de gains, pas de préview créa | C'est LA page de matching du réseau ; aujourd'hui c'est une liste brute | 🔴 |
| 7 | **Site 100 % français, sans dark mode** (`lang="fr"`, 0 token dark) | L'audience gaming est internationale et majoritairement en thème sombre ; LaunchAura gère déjà fr/en/es | 🟡 |
| 8 | **Onboarding sans checklist** — après l'inscription, l'utilisateur atterrit sur un dashboard vide sans fil conducteur | Time-to-value non guidé = activation au hasard | 🟡 |
| 9 | **Pas de suppression de compte self-service ni préférences email** | Non-conformité RGPD pratique (mailto ≠ self-service) ; digest hebdo sans opt-out | 🟡 |
| 10 | **Pagination absente partout** (ledger take:20, admin take:100, marketplace, rapports) + admin sans recherche | Au-delà de quelques dizaines de lignes, données invisibles et admin ingérable | 🟡 |

---

## 1. Parcours d'entrée (public → compte actif)

### 1.1 Authentification — 🔴
- **Vérifié** : `grep "oublié|forgot"` sur la page connexion → 0 occurrence ; aucune route
  reset. À construire : lien sur /connexion → `/mot-de-passe-oublie` (email + token
  `VerificationToken`, déjà en base) → `/reinitialiser?token=`. ~2 h de travail, dette
  la plus rentable du produit.
- **2FA sans secours** (vérifié : 0 « recovery » dans la route 2FA et les réglages).
  Générer 8 codes à usage unique au moment de l'activation (hashés en base, affichés une
  fois), acceptés à la place du TOTP au login. 🔴
- L'inscription ne propose pas de **choix de rôle réellement différenciant** : `?role=`
  est dans les URLs marketing mais l'atterrissage post-signup est identique. Router
  éditeur → wizard placement, annonceur → wizard campagne. 🟡
- Pas de **force du mot de passe visible** (règles Zod strictes mais découvertes à
  l'erreur) : jauge + règles affichées en direct. ⚪

### 1.2 Onboarding & activation — 🟡
- Aucune **checklist de première valeur**. Recommandé : carte persistante sur la vue
  d'ensemble tant que non complétée — éditeur : ① vérifier l'email ② créer un placement
  ③ recevoir le premier ping ④ rejoindre une campagne / activer l'auto-fill ⑤ premier
  gain. Annonceur : ① vérifier l'email ② créditer ③ créer ④ soumettre. Chaque étape
  cliquable, barre de progression. C'est le levier d'activation n°1.
- Le **live-test placement** existe (excellent) mais n'est pas mis en scène : après la
  création, rediriger directement sur la page du placement avec le panneau « en attente
  du premier ping » visible à l'écran, pas sur la liste.
- **Emails de bienvenue absents** : un email post-inscription par rôle (3 étapes + lien
  guide plateforme) augmente le retour J+1. 🟡

### 1.3 Site public — 🟡
- **/tarifs statique** (vérifié : 72 lignes, 0 état interactif). Promis depuis l'audit
  v1 : simulateur éditeur (« X joueurs/jour sur telle plateforme ≈ Y €/mois ») et
  simulateur annonceur (« budget X ≈ Y impressions/clics »). C'est la page la plus
  persuasive possible pour les deux personas. 🟡
- **/developpeurs** : doc statique sans spec OpenAPI ni try-it ; pas de sélecteur de
  langage (curl/JS/Java/Lua alignés avec les intégrations livrées). 🟡
- Pas de **preuve sociale** (logos de serveurs, compteurs réels d'impressions servies,
  témoignages) sur la landing — les stats actuelles sont des promesses produit, pas des
  chiffres vivants. Brancher un compteur réel (DailyStat agrégé, mis en cache 1 h). ⚪
- **FAQ/Contact** existent (bien) mais aucune FAQ contextuelle dans les dashboards
  (ex. « pourquoi mes gains sont en attente ? » au moment où ça arrive). ⚪

---

## 2. Espace éditeur

### 2.1 Marketplace — 🔴 (la page la plus sous-développée du produit)
Vérifié : 34 lignes, 1 seule occurrence de filtre/input. Manquent :
- **Filtres** (plateforme compatible, format, pays, enchère min) et **tri** (eCPM
  décroissant par défaut — le critère de décision réel).
- **Estimation de gains** par campagne : « ≈ X € / 1000 impressions pour toi » calculée
  depuis `bidAmountCents × 70 % × ton boost` — transforme une liste abstraite en
  décision monétaire concrète.
- **Préview de la créa** (le composant `CampaignPreview` existe déjà côté annonceur —
  le réutiliser tel quel).
- **Badge compatibilité** (« compatible avec 2 de tes 3 placements ») et bouton rejoindre
  par placement plutôt que global.
- État vide intelligent : si aucune campagne ne matche, suggérer l'auto-fill.

### 2.2 Placements — 🟡
- **Aucune UI de renommage / webhook** (vérifié : PATCH API existe, jamais exposée).
  Ajouter une carte « Réglages » sur la page placement (nom, webhook, pays, langue).
- La **liste** des placements n'affiche ni dernier ping ni gains — ajouter santé
  (pastille verte/orange/rouge selon lastSeenAt) et gains 30 j par ligne.
- **Suppression** : exposée ? (DELETE existe) — ajouter la zone de danger avec
  confirmation typée (« tape le nom du placement »), pas un `confirm()` natif.

### 2.3 Portefeuille — 🟡
- Ledger `take: 20` sans pagination ni **export CSV** (vérifié) — un éditeur sérieux a
  besoin de son historique complet pour sa compta. Pagination + export alignés sur les
  rapports.
- Les **gains en quarantaine** (pendingCents) doivent être expliqués sur place : encart
  « X € en cours de vérification, libération le JJ/MM » (données déjà en base via
  heldUntil).
- Afficher la **progression vers le seuil de retrait** (barre 0 → 10 €) pour les petits
  éditeurs : c'est motivationnel et ça réduit les questions support.

### 2.4 Boost — ⚪
- La page montre le score mais pas **comment progresser** : pour chaque composant, une
  ligne « prochain palier : +N % si … » (formules déjà dans lib/boost). Gamification
  gratuite, déjà calculable.

### 2.5 Affiliation — ⚪
- Manquent : stats par filleul (déjà en base via AffiliateCommission), kit de promo
  (bannières prêtes, texte à copier), et QR code du lien.

---

## 3. Espace annonceur

### 3.1 Cycle de vie de campagne — 🔴
- **Aucune édition** (vérifié : PATCH ne connaît que pause/resume/cancel). Minimum
  vital : édition complète en DRAFT ; en ACTIVE/PAUSED, édition des champs sans impact
  budgétaire (créa, ciblage) avec re-modération automatique si la créa change.
- **Pas de duplication** : « Dupliquer » = le moyen n°1 de relancer une campagne
  terminée. Trivial à implémenter (copie + statut DRAFT + nouveau linkCode).
- **Multi-créas (F5, reporté)** reste le chantier wizard majeur : gestion de la liste de
  créas sur la page campagne + rotation → prérequis A/B.
- La liste campagnes n'a **ni recherche ni filtre par statut** — pénible dès 10 campagnes.

### 3.2 Rapports — 🟡
- Pas de **sélecteur de période** (7/30/90 j, personnalisé) — 30 j codé en dur.
- Pas de **breakdown par placement** côté annonceur (« où ma campagne tourne le mieux »)
  alors que DailyStat le contient déjà.
- Les **conversions** n'apparaissent que sur la fiche campagne — les intégrer aux
  rapports (colonne + CPA calculé).

### 3.3 Facturation — ⚪
- Auto-recharge (« si solde < X, recharger Y ») : champ d'intention déjà pertinent,
  nécessite un moyen de paiement enregistré (Stripe SetupIntent) — chantier moyen.
- Récapitulatif mensuel PDF consolidé (toutes campagnes) en plus des factures par dépôt.

---

## 4. Admin — 🟡
- **Aucune recherche** (vérifié : 0 input sur /admin/utilisateurs) et `take: 100` sans
  pagination partout. Dès 200 utilisateurs, l'admin est aveugle. Recherche (email/nom) +
  pagination = priorité admin n°1.
- Pas de **vue détail utilisateur** (solde, placements, campagnes, signaux fraude,
  actions) — tout est éclaté par onglets d'objets.
- La modération n'affiche **pas la préview de la créa** telle que les joueurs la verront
  (réutiliser `CampaignPreview`) ni les compteurs du même annonceur (historique refus).
- Pas d'**export comptable** (écritures ledger période) pour la déclaration fiscale.

---

## 5. Transverse

### 5.1 Mobile — 🔴
Vérifié : 0 `md:hidden` dans layout/topbar dashboards → **aucun menu hamburger**, la
sidebar disparaît simplement sous 900 px. À faire : drawer mobile (hamburger dans la
topbar, panneau coulissant réutilisant les mêmes sections), et audit rapide des tableaux
(rapports, transparence, admin) en overflow-x.

### 5.2 Accessibilité — 🟡
- **Contraste** : `--mint-strong` (#0ec27f) utilisé comme couleur de texte sur blanc
  dans 10 fichiers (vérifié) ≈ 2,6:1 — sous le seuil WCAG AA (4,5:1). Créer un token
  `--mint-text` plus sombre (≈ #0a8f5e) réservé au texte.
- Les `confirm()` natifs (annulation campagne, confiscation admin) sont à remplacer par
  des modales accessibles.
- Wizard : les étapes ne sont pas annoncées (`aria-current="step"`), la barre de
  progression n'a pas de `role="progressbar"`.
- Vérifier le focus visible sur les boutons pilules (outline supprimé par reset ?).

### 5.3 i18n & dark mode — 🟡
- `lang="fr"` en dur, aucun système i18n. Décision à prendre : soit assumer FR-first
  (et le dire), soit next-intl fr/en (l'anglais ouvre 10× le marché éditeurs). Le pont
  LaunchAura (fr/en/es) crée déjà une incohérence pour un utilisateur EN.
- **0 dark mode** (vérifié : plus aucun token sombre dans globals.css). Un thème sombre
  du design system (les tokens s'y prêtent) est un différenciateur d'audience gaming.

### 5.4 SEO technique — 🔴
Vérifié : ni `sitemap.ts`, ni `robots.ts`, ni `opengraph-image`. À livrer :
- `robots.ts` (bloquer /dashboard, /advertiser, /admin, /api, /overlay) ;
- `sitemap.ts` (public : /, personas, /plateformes/*, /tarifs, /faq, /contact,
  /transparence, légal) ;
- image OG de marque + metadata par fiche plateforme (déjà titrées, il manque l'image) ;
- JSON-LD (Organization + FAQPage sur /faq + SoftwareApplication sur les fiches).

### 5.5 Performance perçue — ⚪
- Pages serveur sans `loading.tsx` : navigation dashboard = écran figé pendant la
  requête. Ajouter des skeletons sur rapports/marketplace/admin.
- `router.refresh()` après chaque action (toggle, annulation…) recharge toute la page —
  acceptable, mais les boutons doivent montrer l'état optimiste.
- Recharts uniquement sur rapports : vérifier le code-splitting (import dynamique).

### 5.6 Confiance & RGPD — 🟡
- **Suppression de compte self-service absente** (vérifié) : bouton Paramètres →
  anonymisation + conservation des écritures légales.
- **Préférences email absentes** (vérifié : aucun opt-out) : le digest hebdo part sans
  consentement paramétrable → champ `emailDigest boolean` + lien désabonnement dans
  l'email (obligation CNIL).
- **Sessions actives** non visibles (audit v1, toujours pas fait).
- Bandeau cookies : présent ? à vérifier côté Adnow (LaunchAura l'a).

---

## 6. Applications & intégrations à ajouter (au-delà des 7 livrées)

| Intégration | Approche | Effort | Prio |
|---|---|---|---|
| **Rust (Oxide/uMod)** | Plugin C# calqué sur le modèle Minecraft (chat + impressions par joueur) | M | 🟡 |
| **Garry's Mod** | Addon Lua serveur (même squelette que FiveM — HTTP + chat) | S | 🟡 |
| **CS2** | Plugin CounterStrikeSharp (C#) | M | ⚪ |
| **Roblox** | Module HttpService (serveur) — gros marché, contraintes de policy à instruire | M | 🟡 |
| **Godot** | GDScript équivalent du client Unity | S | ⚪ |
| **Telegram** | Bot Node quasi identique au bot Discord (canaux) | S | ⚪ |
| **Extension navigateur** | Pour éditeurs de sites : préview des emplacements + stats rapides | M | ⚪ |
| **App mobile Adnow** (éditeurs) | PWA d'abord (manifest + push web « tu as gagné X € ») avant du natif | M | 🟡 |
| **Godot/Unreal rewarded** | Après postbacks OFFER réels | L | ⚪ |

PWA = le meilleur ratio : le site est déjà responsive (hors nav dashboard), un manifest
+ push notifications transforme le « moment de paie » en notification mobile.

---

## 7. Plan d'exécution recommandé

**Sprint 1 — Ne plus perdre personne (tout 🔴, ~3 j)**
1. Mot de passe oublié (page + email + reset)
2. Codes de récupération 2FA
3. Nav mobile dashboards (drawer hamburger)
4. Édition de campagne (DRAFT complet, ACTIVE limité) + duplication
5. SEO technique (robots, sitemap, OG, JSON-LD)
6. Marketplace v2 (filtres, tri eCPM, estimation gains, préview créa)

**Sprint 2 — Guider et rassurer (🟡)**
7. Checklist d'onboarding par rôle + emails de bienvenue
8. Réglages placement (renommage/webhook) + santé sur la liste
9. Pagination + export ledger ; pagination + recherche admin
10. Suppression de compte + préférences email + sessions actives
11. Token texte menthe accessible + modales de confirmation
12. Simulateurs /tarifs

**Sprint 3 — Élargir (🟡/⚪)**
13. i18n EN + dark mode
14. PWA + push « moment de paie »
15. Rapports v2 (périodes, breakdown placement, conversions/CPA)
16. Intégrations : Rust, GMod, Roblox, Telegram
17. Boost « comment progresser » + kit affiliation

*Chaque chantier livré : mettre à jour ce fichier (statut + commit).*
