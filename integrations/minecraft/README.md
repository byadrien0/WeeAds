# Plugin Adnow pour Minecraft (Spigot / Paper 1.13+)

Diffuse des messages sponsorisés cliquables dans le chat de ton serveur et sois
rémunéré à chaque impression, via [Adnow](https://adnow.online).

## Installation

1. Crée un placement **Serveur de jeu** sur [adnow.online](https://adnow.online) et récupère ta clé `adn_live_…`.
2. Télécharge `Adnow.jar` (ou compile : `mvn package` → `target/Adnow.jar`).
3. Dépose le JAR dans `plugins/` et démarre le serveur une fois.
4. Renseigne `api-key` dans `plugins/Adnow/config.yml`, puis redémarre.
5. Sur adnow.online, ton placement passe au vert dès le premier ping ; rejoins des
   campagnes depuis la marketplace (ou active l'auto-fill).

## Fonctionnement

- Heartbeat + rafraîchissement des campagnes toutes les `poll-interval-seconds`.
- Un message sponsorisé (rotation entre campagnes) toutes les `chat-frequency-seconds`,
  avec lien cliquable tracké.
- Impressions reportées par lot (une par joueur en ligne à chaque diffusion) —
  le capping de fréquence et l'anti-fraude sont appliqués côté Adnow.

## Build

Projet Maven standard, Java 8+, aucune dépendance embarquée (Spigot fournit Gson) :

```bash
mvn package
```

Le dépôt Adnow contient un workflow GitHub Actions qui produit le JAR automatiquement.
