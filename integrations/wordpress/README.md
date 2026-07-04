# Extension WordPress Adnow

Monétise ton site WordPress avec des emplacements Adnow (native/bannière) —
shortcode, widget, zéro code.

## Installation

1. Crée un placement **Site web** sur [adnow.online](https://adnow.online) → clé `adn_live_…`.
2. Zippe le dossier `adnow/` et installe-le via *Extensions → Ajouter → Téléverser*
   (ou copie `adnow/` dans `wp-content/plugins/`), puis active l'extension.
3. *Réglages → Adnow* : colle ta clé API.
4. Insère des annonces :
   - shortcode `[adnow]` (native) ou `[adnow format="banner"]` dans articles/pages ;
   - widget **Annonce Adnow** dans une sidebar.

L'extension charge le SDK officiel (`adnow.online/sdk/adnow.js`) : impressions,
capping et anti-fraude sont gérés côté Adnow. Requiert WordPress 5.8+ et PHP 8.0+.
