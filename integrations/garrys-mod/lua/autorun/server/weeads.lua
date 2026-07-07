-- WeeAds pour Garry's Mod — messages sponsorisés dans le chat, rémunérés à
-- l'impression. Docs : https://adnow-production.up.railway.app/plateformes/garrys-mod
--
-- Installation : place ce dossier dans garrysmod/addons/weeads/ puis renseigne
-- ta clé ci-dessous (placement "Serveur de jeu"). Server-side uniquement.

local API_URL = "https://adnow-production.up.railway.app/api/v1"
local API_KEY = "wa_live_REMPLACE_MOI"
local CHAT_FREQUENCY = 600 -- secondes
local POLL = 60

local campaigns = {}
local rotation = 0

local function headers()
  return { ["Authorization"] = "Bearer " .. API_KEY }
end

local function ping()
  HTTP({
    url = API_URL .. "/ping",
    method = "POST",
    headers = headers(),
    type = "application/json",
    body = util.TableToJSON({ playerCount = #player.GetAll(), version = "gmod" }),
  })
end

local function refresh()
  HTTP({
    url = API_URL .. "/campaigns",
    method = "GET",
    headers = headers(),
    success = function(code, body)
      if code ~= 200 then return end
      local ok, data = pcall(util.JSONToTable, body)
      if ok and data and data.campaigns then campaigns = data.campaigns end
    end,
  })
end

local function broadcastAd()
  if #campaigns == 0 then return end
  local players = player.GetAll()
  if #players == 0 then return end

  rotation = rotation % #campaigns + 1
  local c = campaigns[rotation]

  PrintMessage(HUD_PRINTTALK, "[Pub] " .. (c.headline or "") .. " -> " .. (c.trackedUrl or ""))

  local events = {}
  for _, ply in ipairs(players) do
    table.insert(events, { campaignId = c.campaignId, ref = ply:SteamID64() or ("ent-" .. ply:EntIndex()) })
  end
  HTTP({
    url = API_URL .. "/impressions",
    method = "POST",
    headers = headers(),
    type = "application/json",
    body = util.TableToJSON({ events = events }),
  })
end

if not string.StartWith(API_KEY, "wa_live_") then
  print("[WeeAds] Clé API manquante dans weeads.lua — addon inactif.")
  return
end

hook.Add("Initialize", "WeeAds_Init", function()
  ping(); refresh()
  timer.Create("WeeAds_Poll", POLL, 0, function() ping(); refresh() end)
  timer.Create("WeeAds_Chat", math.max(60, CHAT_FREQUENCY), 0, broadcastAd)
end)
