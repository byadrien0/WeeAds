# Bot Telegram Adnow

Poste des messages sponsorisés (avec bouton) dans ton canal/groupe Telegram,
rémunérés à l'impression. Aucune dépendance (API Bot + fetch natif).

## Installation
1. Crée un placement **Autre** (catégorie Telegram) sur adnow.online.
2. Crée un bot via [@BotFather](https://t.me/BotFather), ajoute-le comme admin
   de ton canal.
3. `cp .env.example .env` (token, chat id, clé Adnow), puis `npm start`.

Un message est posté toutes les `POST_FREQUENCY_SECONDS` (6 h par défaut).
