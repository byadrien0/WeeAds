# WeeAds pour Roblox (bêta)

ModuleScript serveur pour afficher des campagnes WeeAds dans ton expérience
Roblox et être rémunéré à l'impression. Le rendu (SurfaceGui, billboard, panneau)
reste à ta main.

## Installation
1. Active **Allow HTTP Requests** (Game Settings → Security).
2. Crée un placement **Application** sur weeads.com → clé `wa_live_…`.
3. Place `WeeAdsService.lua` (ModuleScript) dans ServerScriptService, puis :

```lua
local WeeAds = require(game.ServerScriptService.WeeAdsService)
WeeAds.Start("wa_live_TA_CLE")

local ad = WeeAds.GetAd()
if ad then
    -- affiche ad.headline / ad.body dans ton UI puis :
    WeeAds.ReportImpression(ad.campaignId, player)
end
```

Respecte les règles de contenu et d'âge de Roblox pour les publicités.
