# Plugin WeeAds pour Minecraft (Spigot / Paper 1.13+)

Diffuse des messages sponsorisés cliquables dans le chat de ton serveur et sois
rémunéré à chaque impression, via [WeeAds](https://adnow-production.up.railway.app).

## Installation

1. Crée un placement **Serveur de jeu** sur [weeads.com](https://adnow-production.up.railway.app) et récupère ta clé `wa_live_…`.
2. Télécharge `WeeAds.jar` (ou compile : `mvn package` → `target/WeeAds.jar`).
3. Dépose le JAR dans `plugins/` et démarre le serveur une fois.
4. Renseigne `api-key` dans `plugins/WeeAds/config.yml`, puis redémarre.
5. Sur weeads.com, ton placement passe au vert dès le premier ping ; rejoins des
   campagnes depuis la marketplace (ou active l'auto-fill).

## Fonctionnement

- Heartbeat + rafraîchissement des campagnes toutes les `poll-interval-seconds`.
- Un message sponsorisé (rotation entre campagnes) toutes les `chat-frequency-seconds`,
  avec lien cliquable tracké.
- Impressions reportées par lot (une par joueur en ligne à chaque diffusion) —
  le capping de fréquence et l'anti-fraude sont appliqués côté WeeAds.

## Build

Projet Maven standard, Java 8+, aucune dépendance embarquée (Spigot fournit Gson) :

```bash
mvn package
```

Le dépôt WeeAds contient un workflow GitHub Actions qui compile le JAR officiel et
le publie automatiquement dans `public/integrations/weeads-minecraft.jar` — les
éditeurs n'ont donc jamais à compiler quoi que ce soit.
