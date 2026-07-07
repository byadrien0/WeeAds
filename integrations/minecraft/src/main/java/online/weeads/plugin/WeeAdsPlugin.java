package online.weeads.plugin;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import net.md_5.bungee.api.chat.ClickEvent;
import net.md_5.bungee.api.chat.TextComponent;
import org.bukkit.Bukkit;
import org.bukkit.ChatColor;
import org.bukkit.entity.Player;
import org.bukkit.plugin.java.JavaPlugin;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Plugin WeeAds pour Spigot/Paper 1.13+.
 * - Ping périodique (heartbeat) : active le placement côté WeeAds.
 * - Récupère les campagnes actives et diffuse un message sponsorisé cliquable
 *   dans le chat à intervalle configurable.
 * - Reporte les impressions par lot (une par joueur en ligne à chaque diffusion).
 * Aucune dépendance externe : HttpURLConnection + Gson (embarqué par Spigot).
 */
public final class WeeAdsPlugin extends JavaPlugin {

    private String apiUrl;
    private String apiKey;
    private final List<JsonObject> campaigns = new CopyOnWriteArrayList<>();
    private int rotationIndex = 0;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        apiUrl = getConfig().getString("api-url", "https://adnow-production.up.railway.app/api/v1").replaceAll("/+$", "");
        apiKey = getConfig().getString("api-key", "");

        if (apiKey == null || !apiKey.startsWith("wa_live_")) {
            getLogger().severe("Clé API manquante ou invalide dans config.yml (api-key: wa_live_...). Plugin désactivé.");
            getServer().getPluginManager().disablePlugin(this);
            return;
        }

        long pollTicks = Math.max(30, getConfig().getInt("poll-interval-seconds", 60)) * 20L;
        long chatTicks = Math.max(60, getConfig().getInt("chat-frequency-seconds", 600)) * 20L;

        // Heartbeat + rafraîchissement des campagnes (async).
        Bukkit.getScheduler().runTaskTimerAsynchronously(this, () -> {
            ping();
            refreshCampaigns();
        }, 20L, pollTicks);

        // Diffusion chat (le broadcast repasse sur le thread principal).
        Bukkit.getScheduler().runTaskTimerAsynchronously(this, this::broadcastAd, chatTicks, chatTicks);

        getLogger().info("WeeAds activé — placement en cours de vérification (premier ping envoyé).");
    }

    /* ------------------------------------------------------------------ */

    private void ping() {
        JsonObject body = new JsonObject();
        body.addProperty("playerCount", Bukkit.getOnlinePlayers().size());
        body.addProperty("version", Bukkit.getBukkitVersion());
        http("POST", "/ping", body.toString());
    }

    private void refreshCampaigns() {
        String res = http("GET", "/campaigns", null);
        if (res == null) return;
        try {
            JsonObject json = new Gson().fromJson(res, JsonObject.class);
            JsonArray arr = json.getAsJsonArray("campaigns");
            campaigns.clear();
            for (int i = 0; i < arr.size(); i++) campaigns.add(arr.get(i).getAsJsonObject());
        } catch (Exception e) {
            getLogger().warning("Réponse campagnes illisible : " + e.getMessage());
        }
    }

    private void broadcastAd() {
        if (campaigns.isEmpty()) return;
        List<Player> players = new ArrayList<>(Bukkit.getOnlinePlayers());
        if (players.isEmpty()) return;

        JsonObject c = campaigns.get(rotationIndex % campaigns.size());
        rotationIndex++;

        String prefix = ChatColor.translateAlternateColorCodes('&',
                getConfig().getString("message-prefix", "&6[Pub]&r "));
        String headline = c.has("headline") && !c.get("headline").isJsonNull() ? c.get("headline").getAsString() : "";
        String bodyTxt = c.has("body") && !c.get("body").isJsonNull() ? c.get("body").getAsString() : "";
        String cta = c.has("ctaText") && !c.get("ctaText").isJsonNull() ? c.get("ctaText").getAsString() : "En savoir plus";
        String url = c.get("trackedUrl").getAsString();

        TextComponent line = new TextComponent(prefix + ChatColor.AQUA + headline
                + (bodyTxt.isEmpty() ? "" : ChatColor.GRAY + " — " + bodyTxt));
        TextComponent link = new TextComponent(" " + ChatColor.GREEN + "" + ChatColor.UNDERLINE + "➜ " + cta);
        link.setClickEvent(new ClickEvent(ClickEvent.Action.OPEN_URL, url));
        line.addExtra(link);

        // Broadcast sur le thread principal.
        Bukkit.getScheduler().runTask(this, () -> {
            for (Player p : players) p.spigot().sendMessage(line);
        });

        // Impressions : une par joueur présent, par lot.
        JsonArray events = new JsonArray();
        String campaignId = c.get("campaignId").getAsString();
        for (Player p : players) {
            JsonObject ev = new JsonObject();
            ev.addProperty("campaignId", campaignId);
            ev.addProperty("ref", p.getUniqueId().toString());
            events.add(ev);
        }
        JsonObject payload = new JsonObject();
        payload.add("events", events);
        http("POST", "/impressions", payload.toString());
    }

    /* ------------------------------------------------------------------ */

    /** Appel HTTP minimaliste ; renvoie le corps ou null (jamais d'exception). */
    private String http(String method, String path, String body) {
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(apiUrl + path).openConnection();
            conn.setRequestMethod(method);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("Authorization", "Bearer " + apiKey);
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setRequestProperty("User-Agent", "WeeAds-Minecraft/1.0");
            if (body != null) {
                conn.setDoOutput(true);
                try (OutputStream os = conn.getOutputStream()) {
                    os.write(body.getBytes(StandardCharsets.UTF_8));
                }
            }
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                getLogger().warning("WeeAds " + path + " → HTTP " + code);
                return null;
            }
            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String l;
                while ((l = r.readLine()) != null) sb.append(l);
            }
            return sb.toString();
        } catch (Exception e) {
            getLogger().warning("WeeAds " + path + " injoignable : " + e.getMessage());
            return null;
        }
    }
}
