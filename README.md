# WeeAds

La régie publicitaire pour serveurs de jeux, sites, applications et communautés Discord. Réécriture complète en
**Next.js 14 / TypeScript / Prisma / PostgreSQL**.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **PostgreSQL** + **Prisma**
- **NextAuth v4** — Credentials (bcrypt) + OAuth Discord / Google / Twitch
- **Stripe** — financement des campagnes annonceur + retraits Stripe Connect
- **Tailwind CSS** — design system par variables CSS (tokens dans `src/app/globals.css`)
- **Zod** — validation de toutes les entrées API / formulaires

## Fonctionnalités

- Campagnes multi-format : texte, bannière image, vidéo, offre récompensée — ciblage par plateforme, catégorie, pays.
- Intégration générique (n'importe quel jeu/site/app) via API REST signée + webhooks HMAC — voir [`/developpeurs`](./src/app/developpeurs).
- Système de **boost de rémunération** (`src/lib/boost.ts`) : multiplicateur basé sur le CTR relatif, la régularité, le palier de volume et le parrainage actif.
- **Programme d'affiliation** (`src/lib/affiliate.ts`) : commissions financées par la marge WeeAds, jamais déduites du filleul.
- Portefeuille, retraits (Stripe Connect / PayPal / virement / crypto), facturation Stripe.
- Panel admin : modération des campagnes, gestion utilisateurs/placements, retraits, journal d'audit, feature flags.
- Pages légales complètes (CGU, CGV, confidentialité RGPD, mentions légales, cookies, charte d'affiliation, politique de contenu publicitaire) dans `src/app/legal/`.

## Démarrage local

```bash
cp .env.example .env.local     # puis complète les secrets nécessaires
npm install

# Base de données locale (nécessite Docker Desktop démarré)
npm run local:postgres
npm run db:push
npm run db:seed                # crée un compte admin + un compte démo

npm run dev                    # http://localhost:3001
```

Comptes créés par `db:seed` :

- `admin@weeads.com` / `WeeAdsAdmin123!` (SUPER_ADMIN)
- `demo@weeads.com` / `DemoWeeAds123!` (utilisateur avec un placement + une campagne de démo)

> Si Docker n'est pas disponible, pointe `DATABASE_URL` dans `.env.local` vers n'importe quelle instance
> PostgreSQL accessible (Railway, Supabase, Neon…), puis lance `npm run db:push`.

## Jobs planifiés (CRON_SECRET requis, header `x-cron-secret`)

Ces jobs ne tournent pas automatiquement — routes POST protégées, à appeler depuis un scheduler
externe (cron Railway, GitHub Actions…) :

| Route | Fréquence conseillée | Rôle |
|---|---|---|
| `/api/cron/stats` | Toutes les heures | Agrégats `DailyStat` (rapports & dashboards) |
| `/api/cron/boost` | Chaque nuit | Recalcul des multiplicateurs de boost |
| `/api/cron/commissions` | Chaque nuit | Commissions d'affiliation |
| `/api/cron/fraud` | Chaque nuit | Libération des quarantaines + scan anomalies CTR + purge RateLimit |
| `/api/cron/weekly-digest` | Chaque lundi | Email récapitulatif des gains hebdo aux éditeurs |

```bash
CRON_SECRET=xxx BASE_URL=https://adnow-production.up.railway.app node scripts/run-crons.js
```

## Structure

```
src/app/            Pages (App Router) : site public, /dashboard, /admin, API routes
src/components/      Composants (marketing, dashboard, admin)
src/lib/             Logique métier : auth, crypto, boost, affiliate, revenue, validation…
prisma/schema.prisma Modèle de données complet
```

## Sécurité

- Mots de passe hachés (bcrypt, coût 12), clés API publishers hashées (SHA-256), secrets tiers chiffrés
  (AES-256-GCM) — voir `src/lib/crypto.ts`.
- Rate limiting sur l'authentification, la création de ressources et l'API v1 (`src/lib/rate-limit.ts`).
- Headers de sécurité (CSP, X-Frame-Options…) dans `next.config.mjs`.
- Modération obligatoire de chaque campagne avant diffusion, remboursement Stripe automatique en cas de refus.
- Webhooks sortants signés HMAC-SHA256.

## Déploiement sur Railway

Le projet est prêt pour Railway (Nixpacks) : `railway.json` + `nixpacks.toml` + `deploy/railway-start.sh`.

1. **Nouveau projet Railway** → *Deploy from GitHub repo* → sélectionner `byadrien0/WeeAds`.
2. **Ajouter un service PostgreSQL** dans le même projet Railway (bouton *+ New* → *Database* → *PostgreSQL*).
   Railway expose sa variable `DATABASE_URL` — référence-la dans le service WeeAds (*Variables* → *New Variable* →
   *Add Reference* → choisir `DATABASE_URL` du service Postgres), ou copie sa valeur directement.
3. **Variables d'environnement** à définir sur le service WeeAds (voir `.env.example` pour la liste complète) :
   - `DATABASE_URL` (référence au service Postgres)
   - `NEXTAUTH_URL` et `NEXT_PUBLIC_BASE_URL` → l'URL publique Railway (ou ton domaine `weeads.com`)
   - `NEXTAUTH_SECRET` → `openssl rand -base64 32`
   - `ENCRYPTION_KEY` → `openssl rand -hex 32`
   - `CRON_SECRET` → une valeur aléatoire, réutilisée pour les jobs boost/affiliation
   - `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET`, `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` (callback OAuth : `https://TON_DOMAINE/api/auth/callback/<provider>`)
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY` (webhook Stripe à pointer vers `https://TON_DOMAINE/api/webhooks/stripe`)
   - `SMTP_*` si l'envoi d'email est activé
4. **Déploiement** : Railway détecte `nixpacks.toml`, exécute `npm ci` puis `npm run build`. Au démarrage,
   `deploy/railway-start.sh` applique le schéma Prisma (`prisma db push`) avant de lancer `next start` — pas de
   migration manuelle nécessaire au premier déploiement.
5. **Domaine** : dans *Settings → Networking*, génère un domaine Railway ou attache `weeads.com` (CNAME).
6. **Recalcul boost/affiliation** : ajoute un *Cron Job* Railway (ou GitHub Actions) qui appelle
   `node scripts/run-crons.js` avec `CRON_SECRET` et `BASE_URL` définis, à la fréquence souhaitée (ex. toutes les nuits).

Une fois en ligne, crée ton premier compte admin en t'inscrivant normalement puis en passant son rôle à
`SUPER_ADMIN` directement en base (`UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = '...'`), ou via
`npm run db:seed` pointé sur la base de prod (crée un compte `admin@weeads.com` de démonstration — à supprimer/modifier ensuite).
