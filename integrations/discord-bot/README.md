# Bot Discord WeeAds

Diffuse des embeds sponsorisés (image + bouton) dans un salon de ton serveur
Discord et sois rémunéré à l'impression via [WeeAds](https://adnow-production.up.railway.app).

## Installation

1. Crée un placement **Serveur Discord** sur weeads.com → clé `wa_live_…`.
2. Crée une application + bot sur <https://discord.com/developers/applications>
   (aucun intent privilégié requis) et invite-le sur ton serveur avec la
   permission *Envoyer des messages*.
3. Configure et lance :

```bash
cp .env.example .env    # DISCORD_TOKEN, WEEADS_API_KEY, CHANNEL_ID
npm install
npm start
```

Le bot poste un embed sponsorisé toutes les `POST_FREQUENCY_SECONDS`
(6 h par défaut, rotation entre campagnes) et reporte les impressions à WeeAds.
Ton placement passe au vert dès le premier démarrage. Héberge-le où tu veux
(VPS, Railway, la machine du serveur de jeu…).
