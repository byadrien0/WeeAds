# Audit complet Adnow — V4 (2026-07-06)

Régie publicitaire Next.js 14 (App Router) + Prisma/PostgreSQL + NextAuth + Stripe.
~171 fichiers TS/TSX, 36 modèles Prisma, 3 espaces (éditeur, annonceur, admin) + API publique v1.

Cet audit couvre l'**intégrité financière**, la **sécurité**, la **performance**, la **qualité de code**,
l'**expérience utilisateur** et le **SEO/PWA**, avec une feuille de route priorisée.

Légende priorité : 🔴 critique · 🟠 important · 🟡 confort · 🟢 déjà bon.

---

## 0. Ce qui est déjà solide 🟢

Avant les problèmes, l'existant de qualité (à préserver) :

- **En-têtes de sécurité complets** dans `next.config.mjs` : CSP stricte, `X-Frame-Options: DENY`,
  `Permissions-Policy`, `poweredByHeader: false`. Très bon niveau.
- **SEO/PWA** : `sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`, JSON-LD Organization,
  `metadataBase` + templates de titre. Rien à ajouter côté scaffolding.
- **Argent en centimes entiers** partout (`lib/money.ts`), jamais de flottant stocké. Correct.
- **Clés API hachées** (SHA-256, `apiKeyHash`), jamais stockées en clair ; secrets 2FA/KYC chiffrés (`crypto.ts`).
- **Jetons d'impression signés HMAC + nonce à usage unique** (`launcher-token.ts`) : le launcher ne voit
  jamais la clé de placement, l'anti-fraude est bien pensé (quarantaine, `held`/`heldUntil`).
- **Typage strict** : `0` occurrence de `: any`/`as any`, `0` TODO/FIXME traînant, `1` seul `console.*`.
- **Rate-limiting** appliqué sur tous les points d'entrée publics, avec nettoyage via le cron fraude.

C'est une base saine. Les points ci-dessous sont des durcissements, pas une réécriture.

---

## 1. Intégrité financière 🔴 (priorité absolue)

C'est une plateforme qui manipule de l'argent réel. Ce sont les points les plus importants de l'audit.

### 1.1 🔴 Impression non atomique → divergence dépense/crédit
`src/app/api/v1/launcher/impression/route.ts:62-104`

La création de l'impression, l'incrément de `spentCents` de la campagne et le crédit du portefeuille
éditeur sont **trois opérations séparées** (hors transaction commune) :

```
prisma.impression.create(...)            // 1
prisma.campaign.update({ spentCents })   // 2
prisma.wallet.update(...) + ledger       // 3 (transaction séparée)
```

Si le process crashe entre (2) et (3), l'annonceur est **débité sans que l'éditeur soit crédité**
(ou l'inverse). Sur un flux à fort volume, ces incohérences s'accumulent silencieusement.

**Correctif** : englober création impression + incrément dépense + crédit + ledger dans **un seul
`prisma.$transaction`**. La comptabilité doit être tout-ou-rien.

### 1.2 🔴 Course sur le budget → surdépense possible
`impression/route.ts:48-77` et `v1/launcher/ad/route.ts:44-52`

La garde budget est un `read` (`campaign.spentCents >= campaign.budgetCents`) suivi d'un `increment`
non atomique. Deux impressions concurrentes lisent le même `spentCents`, passent toutes deux la garde,
et incrémentent → la campagne **dépasse son budget** (l'annonceur paie plus que ce qu'il a financé).

**Correctif** : rendre l'incrément conditionnel au niveau SQL, p. ex.
`updateMany({ where: { id, spentCents: { lte: budgetCents - costCents } }, data: { spentCents: { increment } } })`
et ne créditer que si `count === 1`. Alternative : contrainte `CHECK (spentCents <= budgetCents)` en base.

### 1.3 🔴 Déduplication des conversions non atomique
`src/app/api/v1/conversions/route.ts:38-45`

`findFirst({ campaignId, ref })` puis `create` : deux postbacks simultanés avec le même `ref`
passent tous deux le test et créent **deux conversions** pour la même commande.

**Correctif** : index unique `@@unique([campaignId, ref])` en base + `create` en `try/catch` sur violation
d'unicité (P2002) traitée comme doublon. C'est la seule garantie fiable.

### 1.4 🟠 Course sur le webhook Stripe (double-crédit)
`src/app/api/webhooks/stripe/route.ts:28-55`

Bonne idée : la garde `purchase.status !== 'PENDING'` rend le rejeu **idempotent**. Mais le `findUnique`
est **hors transaction** : deux livraisons concurrentes du même événement lisent `PENDING` avant que
l'une ait committé → double crédit du portefeuille.

**Correctif** : faire le passage `PENDING → PAID` via un `updateMany({ where: { id, status: 'PENDING' } })`
**à l'intérieur** de la transaction et ne créditer que si `count === 1`. Idéalement, table
`StripeEvent(id @id)` pour dédupliquer par `event.id` (Stripe garantit la livraison ≥ 1 fois).

### 1.5 🟡 Valeur de conversion entièrement contrôlée par l'appelant
`conversions/route.ts:33-34` — le `conversionToken` est statique par campagne et affiché sur la page ;
quiconque le voit peut forger des conversions avec un `value` arbitraire. Acceptable pour du S2S de
confiance, mais à documenter et à borner (plafond de `value`, alerte si anormal).

---

## 2. Sécurité 🟠

- 🟠 **Secrets en `ARG`/`ENV` du Dockerfile** — les logs de build Railway remontent
  `SecretsUsedInArgOrEnv` pour `CRON_SECRET`, `ENCRYPTION_KEY`, `NEXTAUTH_SECRET`, `DATABASE_URL`.
  Ces valeurs se retrouvent dans les couches de l'image. Utiliser les **secrets de build/runtime**
  Railway (variables injectées au runtime) plutôt que des `ARG`/`ENV` en clair dans le Dockerfile généré.
- 🟠 **Rate-limiter à fenêtre fixe, non atomique** (`lib/rate-limit.ts:10-29`) : `findUnique` puis
  `upsert`/`update` séparés → sous forte charge, des rafales passent au-delà de la limite. Pour le chemin
  chaud (`/impression`, `/ad`), envisager un incrément atomique unique ou un store en mémoire/Redis.
  La fenêtre fixe autorise aussi 2× la limite au tournant de fenêtre (défaut connu, à assumer).
- 🟡 **CORS `*` sur `/impression`** (`impression/route.ts:10-14`) : justifié (jeton signé = preuve), mais
  le jeton transite depuis une WebView tierce ; s'assurer que le TTL du jeton est court (à vérifier dans
  `launcher-token.ts`) pour limiter le rejeu inter-origine.
- 🟡 **`clientIpFromHeaders`** fait confiance à `x-forwarded-for` (premier segment). Derrière Railway c'est
  OK, mais l'IP est **falsifiable** si un jour l'app est exposée sans proxy de confiance → le rate-limit
  par IP et le `hashIp` anti-fraude deviennent contournables. Documenter l'hypothèse « proxy de confiance ».

---

## 3. Performance & scalabilité 🟠

Le chemin de serving (`/v1/launcher/ad` + `/v1/launcher/impression`) est le **plus chaud** : appelé à
chaque démarrage de launcher. Aujourd'hui il est lourd.

- 🔴 **Écriture DB à chaque requête d'ad** — `ad/route.ts:24-30` fait un `placement.update` (heartbeat
  `lastSeenAt`) **systématique**. À l'échelle, c'est une écriture par impression servie. **Throttler** :
  ne mettre à jour `lastSeenAt` que s'il date de plus de N minutes (comparaison en mémoire/cache avant write).
- 🟠 **Sélection des campagnes non cachée** — `ad/route.ts:32-42` : `findMany(take: 25)` avec `include:
  creatives` + filtrage JS à chaque appel. Le module `lib/serving-cache.ts` existe mais n'est pas utilisé
  pour cacher la liste des campagnes éligibles. Mettre en cache (quelques secondes) la sélection par
  segment (plateforme/pays) réduirait drastiquement la charge.
- 🟠 **Diffusion déterministe** — on sert toujours `eligible[0]` (meilleure enchère). Conséquences :
  (a) pas de **rotation** → le même utilisateur voit toujours la même pub (fatigue publicitaire, pas de
  *frequency capping*) ; (b) les campagnes à enchère plus basse ne sont **jamais** diffusées (famine).
  Introduire une sélection pondérée par l'enchère (ou une vraie enchère seconde-prix) + capping par
  placement/IP.
- 🟡 **Requête de rate-limit sur chaque appel API** = 2-3 requêtes DB avant même la logique métier.
  Cumulé avec le heartbeat, un simple `/ad` fait ~5 allers-retours DB. À consolider.

---

## 4. Modèle de données & cohérence 🟡

- 🟠 Ajouter les contraintes qui matérialisent les invariants métier :
  - `@@unique([campaignId, ref])` sur `Conversion` (cf. 1.3).
  - Unicité sur `Impression.ref` (déjà `launcher:<nonce>`) pour bloquer le double-report d'un même jeton.
  - `CHECK (spentCents <= budgetCents)` sur `Campaign`, `CHECK (balanceCents >= 0)` sur `Wallet`.
- 🟡 Vérifier les **index** sur les colonnes de filtrage chaud : `Campaign(status, targetPlatformTypes)`
  est requêté à chaque `/ad` — un index partiel sur `status = 'ACTIVE'` aiderait.
- 🟡 La table `RateLimit` grossit vite ; le nettoyage dépend du cron fraude — si ce cron ne tourne pas,
  la table enfle. Prévoir un TTL/partitionnement ou un job dédié.

---

## 5. Qualité & fiabilité 🔴

- 🔴 **Zéro test automatisé** (`0` fichier `*.test.ts`/`*.spec.ts`). Pour une plateforme qui déplace de
  l'argent, c'est le plus gros risque après l'intégrité transactionnelle. Prioriser des tests unitaires
  sur : `revenue.ts` (calcul des parts), `money.ts`, la logique de quarantaine `fraud.ts`, et des tests
  d'intégration sur les routes `/impression`, `/conversions`, webhook Stripe (idempotence + concurrence).
- 🟠 **Aucune limite d'erreur applicative** : pas de `error.tsx`, `global-error.tsx` ni `not-found.tsx`
  (0 trouvé). Une exception serveur renvoie la page d'erreur brute de Next au lieu d'un écran de marque.
- 🟠 **Observabilité** : le webhook Stripe et les crons avalent les erreurs (`catch {}` silencieux
  `stripe/route.ts:21`). Sans logs structurés/alerting, un événement de paiement raté passe inaperçu.
  Ajouter un logger (pino) + capture d'erreurs (Sentry) au minimum sur les chemins argent.
- 🟡 Le script `crons:run` (`scripts/run-crons.js`) — s'assurer qu'il est bien planifié en prod (Railway
  cron ou service séparé) ; `railway.json` ne montre pas de cron ⇒ à confirmer, sinon boost/commissions/
  fraude/digest ne s'exécutent jamais.

---

## 6. Expérience utilisateur (UX/UI) 🟠

C'est le second grand axe demandé. L'ossature est bonne (design system, nav mobile, split-screen auth),
mais plusieurs manques nuisent au ressenti « produit fini ».

### 6.1 États de chargement & d'erreur — le manque le plus visible 🟠
- Aucun `loading.tsx` sur les routes serveur (dashboards, rapports, admin). Sur une connexion lente, la
  navigation semble **figée** (pas de skeleton). Ajouter des `loading.tsx` avec squelettes par section.
- Aucun `error.tsx` / `not-found.tsx` : un identifiant invalide (`/dashboard/placements/[id]`) ou une
  erreur de fetch tombe sur l'écran Next par défaut. Ajouter des écrans de marque avec action de retour.

### 6.2 Formulaires & feedback 🟡
- `TopupForm.tsx` gère bien loading/erreur, mais le **pattern n'est pas uniforme** : auditer chaque
  formulaire (`WithdrawalForm`, `CampaignEditCard`, `AccountSettings`, `PlacementSettings`) pour garantir
  partout : état `disabled` pendant l'envoi, message d'erreur inline, **confirmation de succès** (toast).
- Pas de système de **toast/notification global** visible → les succès (sauvegarde de réglages, copie de
  clé) manquent de retour visuel. Introduire un provider de toasts réutilisable.
- Actions destructrices (annuler une campagne, régénérer une clé, bannir un user) : vérifier qu'il y a
  **une confirmation** systématique (modale), pas seulement un `confirm()` natif.

### 6.3 Accessibilité (a11y) 🟠
- Seulement **8 fichiers** sur ~40 composants utilisent `aria-label`/`role`. Les boutons icône-seule
  (menu, fermer, copier, bell) doivent tous avoir un `aria-label` (certains l'ont, à généraliser).
- **3 `<img>` bruts** au lieu de `next/image` → pas d'optimisation, risque de CLS et d'`alt` manquant.
  Migrer vers `next/image` avec `alt` descriptif.
- Vérifier : focus visible sur tous les interactifs, navigation clavier du drawer mobile (piège de focus),
  contraste (déjà travaillé en Sprint 2, à re-tester sur les badges `text-subtle`).
- Ajouter `aria-live` sur les zones qui se mettent à jour (solde, notifications, erreurs de formulaire).

### 6.4 Parcours & clarté produit 🟡
- **Onboarding éditeur** : le parcours « crée un placement → récupère la clé → branche le plugin → premier
  gain » gagnerait à être guidé (checklist de démarrage sur le dashboard tant qu'aucune impression n'est
  reçue), plutôt que de laisser l'utilisateur deviner.
- **États vides** : `EmptyState.tsx` existe (bien) — vérifier qu'il est utilisé partout (placements,
  campagnes, rapports, notifications) avec une CTA claire vers l'action suivante.
- **LiveIntegrationTest** est un excellent réflexe produit : le mettre en avant dès la création de placement
  pour donner un « aha moment » immédiat (voir une pub de test s'afficher).
- **Rapports** : s'assurer que `ReportChart` (recharts) a un état de chargement, un état « pas assez de
  données », et reste lisible sur mobile (recharts déborde souvent — encapsuler dans un conteneur
  responsive / `ResponsiveContainer`).

### 6.5 Cohérence & polish 🟡
- Uniformiser les libellés monétaires via `formatCents` partout (éviter les `X €` construits à la main
  comme dans `TopupForm.tsx:41` `{cents / 100} €`).
- Vérifier le comportement du drawer mobile : fermeture au changement de route (via `onClick`), mais aussi
  sur touche `Échap` et clic hors zone (le clic hors zone existe, `Échap` à ajouter).

---

## 7. SEO / PWA 🟢 (quasi complet)

- Scaffolding complet (cf. §0). Améliorations mineures :
  - 🟡 `orgJsonLd.sameAs` est vide (`layout.tsx:48`) — y mettre les vrais profils sociaux pour le
    *knowledge graph*.
  - 🟡 Ajouter des images Open Graph **par page clé** (tarifs, éditeurs, annonceurs) et du JSON-LD
    `Product`/`FAQPage` sur `/tarifs` et `/faq` pour des *rich results*.
  - 🟡 Vérifier que `manifest.ts` déclare `screenshots` + `shortcuts` pour une meilleure installabilité PWA.

---

## 8. Feuille de route priorisée

### Sprint « Intégrité » (bloquant avant montée en charge) 🔴
1. Transaction unique pour l'impression (dépense + crédit + ledger) — §1.1.
2. Incrément budget atomique conditionnel — §1.2.
3. Index unique `Conversion(campaignId, ref)` + gestion P2002 — §1.3.
4. Idempotence webhook Stripe (updateMany conditionnel + table `StripeEvent`) — §1.4.
5. Premiers tests d'intégration sur ces 4 chemins (concurrence + rejeu) — §5.

### Sprint « Robustesse » 🟠
6. `error.tsx` + `not-found.tsx` + `loading.tsx` (skeletons) — §5, §6.1.
7. Logger structuré + Sentry sur les chemins argent ; ne plus avaler les erreurs — §5.
8. Confirmer la planification des crons en prod — §5.
9. Secrets Docker hors `ARG`/`ENV` — §2.

### Sprint « Scale » 🟠
10. Throttle du heartbeat `lastSeenAt` + cache de sélection de campagnes — §3.
11. Rotation/pondération d'enchère + frequency capping — §3.
12. Contraintes DB (CHECK budget/solde, index partiels) — §4.

### Sprint « Polish UX » 🟡
13. Provider de toasts + uniformisation des formulaires (loading/erreur/succès) — §6.2.
14. Passe a11y complète (aria-labels, `next/image`, focus, `aria-live`) — §6.3.
15. Onboarding guidé éditeur + états vides avec CTA — §6.4.
16. JSON-LD enrichi + OG par page — §7.

---

## 9. Statut d'implémentation (2026-07-06)

Réalisé dans cette passe (build vert, `tsc`/`lint` propres, 15 tests unitaires au vert) :

**Intégrité 🔴 — fait**
- ✅ Impression 100 % atomique (dépense + impression + crédit dans un seul `$transaction`) — `impression/route.ts`.
- ✅ Garde budget atomique conditionnelle (`updateMany` avec `spentCents <= budget - cost`) → surdépense impossible.
- ✅ Dédup conversions au niveau applicatif (`conversions/route.ts`). ⏳ Contrainte unique DB `(campaignId, ref)` **différée** : nécessite une migration dédiée après nettoyage des doublons historiques en prod (déploiement sûr sans suppression de données).
- ✅ Idempotence webhook Stripe : `PENDING→PAID` conditionnel atomique + table `StripeEvent` (trace best-effort post-traitement, jamais avant).

**Robustesse 🟠 — fait**
- ✅ `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx` (global + dashboard/advertiser/admin) avec squelettes de marque.
- ✅ Logger structuré (`lib/logger.ts`) + wrapper `runCron` (`lib/cron.ts`) : les 5 crons journalisent succès/échec, plus d'erreurs avalées.
- ✅ Pages admin forcées en `dynamic` (données temps réel, plus de pré-rendu statique au build).

**Scale 🟠 — fait**
- ✅ Heartbeat `lastSeenAt` throttlé (écriture seulement à l'activation ou toutes les 2 min).
- ✅ Sélection d'annonce pondérée par l'enchère (`lib/auction.ts`) : rotation + fin de la famine des petites enchères.

**Polish UX 🟡 — fait**
- ✅ Système de toasts global avec `aria-live` (`components/Toast.tsx`), câblé sur `TopupForm` et `CopyLinkField`.
- ✅ `aria-live`/`role="alert"` sur les erreurs de formulaire ; `role="dialog"`/`aria-modal` + fermeture Échap + blocage du scroll sur le drawer mobile.
- ✅ Checklist d'onboarding éditeur (`OnboardingChecklist.tsx`) affichée jusqu'à la première impression.
- ✅ JSON-LD `FAQPage` sur `/faq` (rich results).

**Tests — amorcé**
- ✅ Vitest configuré + 15 tests unitaires : `money`, `revenue`, `auction` (pondération, non-famine), `serving-cache` (plages horaires, passage minuit).

### Reste à faire (hors périmètre de cette passe)
- 🟠 **Secrets Docker** (`CRON_SECRET`, `ENCRYPTION_KEY`, `NEXTAUTH_SECRET`, `DATABASE_URL` en `ARG`/`ENV`) : à corriger côté **config Railway/nixpacks** (secrets runtime), pas dans le code applicatif.
- 🟠 **Tests d'intégration** des routes argent (concurrence/rejeu réels) : nécessitent un Postgres de test (testcontainers ou base dédiée CI).
- 🟡 **Sentry** : le point d'extension est prêt dans `lib/logger.ts` — reste à brancher le DSN.
- 🟡 **Frequency capping** réel : nécessite un identifiant de viewer transmis par le launcher + colonne dédiée (le picker pondéré traite déjà la fatigue au niveau réseau).
- 🟡 **Rate-limiter atomique / Redis** pour le chemin chaud, et **cache de sélection de campagnes** : améliorations de scale à faire quand le volume l'exige.
- 🟡 Uniformisation toasts sur les formulaires restants (`WithdrawalForm`, `AccountSettings`, `PlacementSettings`, `CampaignEditCard`) sur le modèle de `TopupForm`.

## Annexe — méthode

Audit statique du dépôt au commit `d9e4b61`. Lecture ciblée du schéma Prisma, des libs cœur
(`api-auth`, `rate-limit`, `revenue`, `money`, `crypto`, `fraud`), des routes argent
(`webhooks/stripe`, `v1/launcher/ad`, `v1/launcher/impression`, `v1/conversions`), de la configuration
(`next.config.mjs`, `layout.tsx`) et d'un échantillon de composants UI. Les points 🔴 concurrence/argent
sont déduits de la lecture du code (non reproduits en charge) mais correspondent à des schémas
read-then-write classiques et méritent correction prioritaire.
