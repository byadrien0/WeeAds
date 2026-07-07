--!strict
-- WeeAds pour Roblox — ModuleScript serveur (HttpService).
-- Docs : https://adnow-production.up.railway.app/plateformes/roblox
--
-- Installation :
--   1. Active "Allow HTTP Requests" dans Game Settings > Security.
--   2. Place ce ModuleScript dans ServerScriptService.
--   3. Dans un Script serveur :
--        local WeeAds = require(game.ServerScriptService.WeeAdsService)
--        WeeAds.Start("wa_live_TA_CLE")
--      Puis affiche les campagnes dans ton UI et appelle WeeAds.ReportImpression.

local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")

local WeeAds = {}
WeeAds.__index = WeeAds

local API_URL = "https://adnow-production.up.railway.app/api/v1"
local apiKey: string? = nil
local campaigns: { any } = {}
local rotation = 0

local function request(method: string, path: string, body: any): any?
	local ok, res = pcall(function()
		return HttpService:RequestAsync({
			Url = API_URL .. path,
			Method = method,
			Headers = { ["Authorization"] = "Bearer " .. (apiKey or ""), ["Content-Type"] = "application/json" },
			Body = if body then HttpService:JSONEncode(body) else nil,
		})
	end)
	if ok and res.Success then
		if res.Body ~= "" then
			local decoded = pcall(HttpService.JSONDecode, HttpService, res.Body)
			return if decoded then HttpService:JSONDecode(res.Body) else nil
		end
		return true
	end
	return nil
end

--- Récupère la prochaine campagne (rotation), ou nil.
function WeeAds.GetAd(): any?
	if #campaigns == 0 then return nil end
	rotation = rotation % #campaigns + 1
	return campaigns[rotation]
end

--- À appeler quand une pub est affichée à un joueur.
function WeeAds.ReportImpression(campaignId: string, player: Player)
	task.spawn(function()
		request("POST", "/impressions", { events = { { campaignId = campaignId, ref = tostring(player.UserId) } } })
	end)
end

--- Démarre le service : ping + rafraîchissement périodique des campagnes.
function WeeAds.Start(key: string)
	apiKey = key
	task.spawn(function()
		while true do
			request("POST", "/ping", { playerCount = #Players:GetPlayers(), version = "roblox" })
			local data = request("GET", "/campaigns", nil)
			if typeof(data) == "table" and data.campaigns then
				campaigns = data.campaigns
			end
			task.wait(60)
		end
	end)
end

return WeeAds
