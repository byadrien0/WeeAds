# Adnow pour Roblox (bêta)

ModuleScript serveur pour afficher des campagnes Adnow dans ton expérience
Roblox et être rémunéré à l'impression. Le rendu (SurfaceGui, billboard, panneau)
reste à ta main.

## Installation
1. Active **Allow HTTP Requests** (Game Settings → Security).
2. Crée un placement **Application** sur adnow.online → clé `adn_live_…`.
3. Place `AdnowService.lua` (ModuleScript) dans ServerScriptService, puis :

```lua
local Adnow = require(game.ServerScriptService.AdnowService)
Adnow.Start("adn_live_TA_CLE")

local ad = Adnow.GetAd()
if ad then
    -- affiche ad.headline / ad.body dans ton UI puis :
    Adnow.ReportImpression(ad.campaignId, player)
end
```

Respecte les règles de contenu et d'âge de Roblox pour les publicités.
