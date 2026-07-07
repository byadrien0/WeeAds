# Extension WordPress WeeAds

Monétise ton site WordPress avec des emplacements WeeAds (native/bannière) —
shortcode, widget, zéro code.

## Installation

1. Crée un placement **Site web** sur [weeads.com](https://adnow-production.up.railway.app) → clé `wa_live_…`.
2. Zippe le dossier `weeads/` et installe-le via *Extensions → Ajouter → Téléverser*
   (ou copie `weeads/` dans `wp-content/plugins/`), puis active l'extension.
3. *Réglages → WeeAds* : colle ta clé API.
4. Insère des annonces :
   - shortcode `[weeads]` (native) ou `[weeads format="banner"]` dans articles/pages ;
   - widget **Annonce WeeAds** dans une sidebar.

L'extension charge le SDK officiel (`weeads.com/sdk/weeads.js`) : impressions,
capping et anti-fraude sont gérés côté WeeAds. Requiert WordPress 5.8+ et PHP 8.0+.
