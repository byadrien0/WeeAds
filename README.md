# Adnow

La régie publicitaire pour serveurs de jeux, sites, applications et communautés Discord. Réécriture complète en
**Next.js 14 / TypeScript / Prisma / PostgreSQL** de l'ancienne version PHP (conservée pour référence dans
[`legacy-php/`](./legacy-php)).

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
- **Programme d'affiliation** (`src/lib/affiliate.ts`) : commissions financées par la marge Adnow, jamais déduites du filleul.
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

- `admin@adnow.online` / `AdnowAdmin123!` (SUPER_ADMIN)
- `demo@adnow.online` / `DemoAdnow123!` (utilisateur avec un placement + une campagne de démo)

> Si Docker n'est pas disponible, pointe `DATABASE_URL` dans `.env.local` vers n'importe quelle instance
> PostgreSQL accessible (Railway, Supabase, Neon…), puis lance `npm run db:push`.

## Recalcul du boost et des commissions d'affiliation

Ces jobs ne tournent pas automatiquement — ils sont exposés en routes protégées par `CRON_SECRET`, à appeler
depuis un scheduler externe (cron Railway, GitHub Actions…) :

```bash
CRON_SECRET=xxx BASE_URL=https://adnow.online node scripts/recompute-boost.js
```

## Structure

```
src/app/            Pages (App Router) : site public, /dashboard, /admin, API routes
src/components/      Composants (marketing, dashboard, admin)
src/lib/             Logique métier : auth, crypto, boost, affiliate, revenue, validation…
prisma/schema.prisma Modèle de données complet
legacy-php/          Ancienne version PHP, conservée pour référence
```

## Sécurité

- Mots de passe hachés (bcrypt, coût 12), clés API publishers hashées (SHA-256), secrets tiers chiffrés
  (AES-256-GCM) — voir `src/lib/crypto.ts`.
- Rate limiting sur l'authentification, la création de ressources et l'API v1 (`src/lib/rate-limit.ts`).
- Headers de sécurité (CSP, X-Frame-Options…) dans `next.config.mjs`.
- Modération obligatoire de chaque campagne avant diffusion, remboursement Stripe automatique en cas de refus.
- Webhooks sortants signés HMAC-SHA256.

## Déploiement

Configuration Railway/Nixpacks incluse (`railway.json`, `nixpacks.toml`), sur le même modèle que le projet
sœur LaunchAura.
