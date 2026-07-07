--[[
  Resource WeeAds pour FiveM (server-side uniquement).
  - Heartbeat + récupération des campagnes actives.
  - Message sponsorisé dans le chat à intervalle configurable (rotation).
  - Impressions reportées par lot (une par joueur connecté à chaque diffusion).
  L'anti-fraude, le capping et la facturation sont gérés côté WeeAds.
]]

local campaigns = {}
local rotationIndex = 0

local function headers()
  return {
    ['Authorization'] = 'Bearer ' .. Config.ApiKey,
    ['Content-Type'] = 'application/json',
    ['User-Agent'] = 'WeeAds-FiveM/1.0',
  }
end

local function ping()
  local body = json.encode({ playerCount = #GetPlayers(), version = 'fivem' })
  PerformHttpRequest(Config.ApiUrl .. '/ping', function(status)
    if status < 200 or status >= 300 then
      print(('[WeeAds] ping → HTTP %s'):format(status))
    end
  end, 'POST', body, headers())
end

local function refreshCampaigns()
  PerformHttpRequest(Config.ApiUrl .. '/campaigns', function(status, response)
    if status ~= 200 or not response then return end
    local ok, data = pcall(json.decode, response)
    if ok and data and data.campaigns then
      campaigns = data.campaigns
    end
  end, 'GET', '', headers())
end

local function broadcastAd()
  if #campaigns == 0 then return end
  local players = GetPlayers()
  if #players == 0 then return end

  rotationIndex = rotationIndex % #campaigns + 1
  local c = campaigns[rotationIndex]

  local headline = c.headline or ''
  local body = c.body or ''
  local cta = c.ctaText or 'En savoir plus'

  -- Message chat (le lien est affiché : FiveM ne supporte pas le clic natif).
  TriggerClientEvent('chat:addMessage', -1, {
    multiline = true,
    args = {
      Config.Prefix .. '^5' .. headline,
      (body ~= '' and (body .. ' ') or '') .. '^2' .. cta .. ' → ' .. (c.trackedUrl or ''),
    },
  })

  -- Impressions par lot : une par joueur connecté (ref = licence du joueur).
  local events = {}
  for _, src in ipairs(players) do
    local ref = GetPlayerIdentifierByType(src, 'license') or ('src-' .. src)
    events[#events + 1] = { campaignId = c.campaignId, ref = ref }
  end
  PerformHttpRequest(Config.ApiUrl .. '/impressions', function() end, 'POST', json.encode({ events = events }), headers())
end

CreateThread(function()
  if not Config.ApiKey or not Config.ApiKey:find('^wa_live_') then
    print('[WeeAds] Clé API manquante dans config.lua (wa_live_...). Resource inactive.')
    return
  end

  -- Premier ping immédiat : active le placement côté WeeAds.
  ping()
  refreshCampaigns()

  local poll = math.max(30, Config.PollIntervalSeconds) * 1000
  local chat = math.max(60, Config.ChatFrequencySeconds) * 1000
  local lastPoll, lastChat = GetGameTimer(), GetGameTimer()

  while true do
    Wait(5000)
    local now = GetGameTimer()
    if now - lastPoll >= poll then
      lastPoll = now
      ping()
      refreshCampaigns()
    end
    if now - lastChat >= chat then
      lastChat = now
      broadcastAd()
    end
  end
end)
