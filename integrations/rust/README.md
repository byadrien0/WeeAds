# WeeAds pour Rust (Oxide / uMod)

Messages sponsorisés dans le chat de ton serveur Rust, rémunérés à l'impression.

## Installation
1. Crée un placement **Serveur de jeu** (catégorie Rust) sur weeads.com.
2. Dépose `WeeAds.cs` dans `oxide/plugins/`.
3. Renseigne ta clé dans `oxide/config/WeeAds.json`, puis `oxide.reload WeeAds`.

Requiert le paquet Newtonsoft.Json (fourni par Oxide). Le placement s'active au
premier ping.
