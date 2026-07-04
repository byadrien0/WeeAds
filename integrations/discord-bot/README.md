# Bot Discord Adnow

Diffuse des embeds sponsorisés (image + bouton) dans un salon de ton serveur
Discord et sois rémunéré à l'impression via [Adnow](https://adnow.online).

## Installation

1. Crée un placement **Serveur Discord** sur adnow.online → clé `adn_live_…`.
2. Crée une application + bot sur <https://discord.com/developers/applications>
   (aucun intent privilégié requis) et invite-le sur ton serveur avec la
   permission *Envoyer des messages*.
3. Configure et lance :

```bash
cp .env.example .env    # DISCORD_TOKEN, ADNOW_API_KEY, CHANNEL_ID
npm install
npm start
```

Le bot poste un embed sponsorisé toutes les `POST_FREQUENCY_SECONDS`
(6 h par défaut, rotation entre campagnes) et reporte les impressions à Adnow.
Ton placement passe au vert dès le premier démarrage. Héberge-le où tu veux
(VPS, Railway, la machine du serveur de jeu…).
