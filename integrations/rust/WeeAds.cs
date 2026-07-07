// WeeAds pour Rust (Oxide / uMod) — messages sponsorisés dans le chat, rémunérés
// à l'impression. Docs : https://adnow-production.up.railway.app/plateformes/rust
//
// Installation :
//   1. Crée un placement "Serveur de jeu" (catégorie Rust) sur weeads.com.
//   2. Place ce fichier dans oxide/plugins/.
//   3. Configure oxide/config/WeeAds.json (généré au 1er chargement) avec ta clé.
using System;
using System.Collections.Generic;
using Oxide.Core;
using Oxide.Core.Libraries;
using Oxide.Core.Plugins;

namespace Oxide.Plugins
{
    [Info("WeeAds", "WeeAds", "1.0.0")]
    [Description("Diffuse des campagnes WeeAds dans le chat et rémunère à l'impression.")]
    public class WeeAds : CovalencePlugin
    {
        private string apiUrl = "https://adnow-production.up.railway.app/api/v1";
        private string apiKey = "wa_live_REMPLACE_MOI";
        private int chatSeconds = 600;
        private readonly List<Dictionary<string, object>> campaigns = new List<Dictionary<string, object>>();
        private int rotation = 0;

        protected override void LoadDefaultConfig()
        {
            Config["ApiUrl"] = apiUrl;
            Config["ApiKey"] = apiKey;
            Config["ChatFrequencySeconds"] = chatSeconds;
        }

        private void Init()
        {
            apiUrl = ((string)Config["ApiUrl"] ?? apiUrl).TrimEnd('/');
            apiKey = (string)Config["ApiKey"] ?? apiKey;
            chatSeconds = Convert.ToInt32(Config["ChatFrequencySeconds"] ?? 600);
        }

        private void OnServerInitialized()
        {
            if (!apiKey.StartsWith("wa_live_"))
            {
                PrintWarning("Clé API manquante dans config/WeeAds.json — plugin inactif.");
                return;
            }
            Ping();
            Refresh();
            timer.Every(60f, () => { Ping(); Refresh(); });
            timer.Every(Math.Max(60, chatSeconds), BroadcastAd);
        }

        private Dictionary<string, string> Headers() =>
            new Dictionary<string, string> { ["Authorization"] = "Bearer " + apiKey, ["Content-Type"] = "application/json" };

        private void Ping()
        {
            var body = $"{{\"playerCount\":{players.Connected.Count()},\"version\":\"rust\"}}";
            webrequest.Enqueue(apiUrl + "/ping", body, (c, r) => { }, this, RequestMethod.POST, Headers());
        }

        private void Refresh()
        {
            webrequest.Enqueue(apiUrl + "/campaigns", null, (code, response) =>
            {
                if (code != 200 || response == null) return;
                try
                {
                    var parsed = Newtonsoft.Json.JsonConvert.DeserializeObject<Dictionary<string, object>>(response);
                    var list = parsed["campaigns"] as Newtonsoft.Json.Linq.JArray;
                    campaigns.Clear();
                    if (list != null)
                        foreach (var c in list)
                            campaigns.Add(c.ToObject<Dictionary<string, object>>());
                }
                catch (Exception e) { PrintWarning("Campagnes illisibles: " + e.Message); }
            }, this, RequestMethod.GET, Headers());
        }

        private void BroadcastAd()
        {
            if (campaigns.Count == 0) return;
            var c = campaigns[rotation % campaigns.Count];
            rotation++;

            string headline = c.ContainsKey("headline") ? Convert.ToString(c["headline"]) : "";
            string url = Convert.ToString(c["trackedUrl"]);
            server.Broadcast($"[Pub] {headline} — {url}");

            var events = new List<string>();
            foreach (var p in players.Connected)
                events.Add($"{{\"campaignId\":\"{c["campaignId"]}\",\"ref\":\"{p.Id}\"}}");
            var body = "{\"events\":[" + string.Join(",", events) + "]}";
            webrequest.Enqueue(apiUrl + "/impressions", body, (code, r) => { }, this, RequestMethod.POST, Headers());
        }
    }
}
