# WeeAds pour TeamSpeak 3 (bêta)

Messages sponsorisés dans le chat serveur de ton TeamSpeak via ServerQuery,
rémunérés à l'impression.

## Installation

1. Crée un placement **Serveur de jeu** (catégorie TeamSpeak) sur weeads.com.
2. Récupère un accès ServerQuery (identifiants dans les logs du serveur TS3 au
   premier démarrage, ou crée un utilisateur query dédié).
3. Configure et lance :

```bash
cp .env.example .env    # connexion ServerQuery + WEEADS_API_KEY
npm install
npm start
```

Un message sponsorisé (BBCode avec lien cliquable) est envoyé à tout le serveur
toutes les `POST_FREQUENCY_SECONDS` (1 h par défaut), avec une impression par
client connecté. Node 18+.
