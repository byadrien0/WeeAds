/**
 * Bot Discord WeeAds — diffuse des embeds sponsorisés dans un salon et reporte
 * les impressions à WeeAds (rémunération à l'impression).
 *
 * Démarrage :
 *   cp .env.example .env   (puis remplis DISCORD_TOKEN, WEEADS_API_KEY, CHANNEL_ID)
 *   npm install && npm start
 */
import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js'

const {
  DISCORD_TOKEN,
  WEEADS_API_KEY,
  CHANNEL_ID,
  WEEADS_API_URL = 'https://adnow-production.up.railway.app/api/v1',
  POST_FREQUENCY_SECONDS = '21600',
} = process.env

if (!DISCORD_TOKEN || !WEEADS_API_KEY?.startsWith('wa_live_') || !CHANNEL_ID) {
  console.error('[WeeAds] DISCORD_TOKEN, WEEADS_API_KEY (wa_live_...) et CHANNEL_ID sont requis (.env).')
  process.exit(1)
}

const API = WEEADS_API_URL.replace(/\/+$/, '')
const HEADERS = { Authorization: `Bearer ${WEEADS_API_KEY}`, 'Content-Type': 'application/json' }
const frequencyMs = Math.max(300, parseInt(POST_FREQUENCY_SECONDS, 10) || 21600) * 1000

let campaigns = []
let rotation = 0

async function api(method, path, body) {
  try {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: HEADERS,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) {
      console.warn(`[WeeAds] ${path} → HTTP ${res.status}`)
      return null
    }
    return await res.json()
  } catch (err) {
    console.warn(`[WeeAds] ${path} injoignable :`, err.message)
    return null
  }
}

async function refresh(client) {
  const guild = client.guilds.cache.first()
  await api('POST', '/ping', { playerCount: guild?.memberCount ?? 0, version: 'discord' })
  const data = await api('GET', '/campaigns')
  if (data?.campaigns) campaigns = data.campaigns
}

async function postAd(client) {
  if (campaigns.length === 0) return
  const channel = await client.channels.fetch(CHANNEL_ID).catch(() => null)
  if (!channel?.isTextBased()) {
    console.warn('[WeeAds] Salon introuvable ou non textuel :', CHANNEL_ID)
    return
  }

  const c = campaigns[rotation % campaigns.length]
  rotation++

  const embed = new EmbedBuilder()
    .setColor(0x2be4a0)
    .setTitle(c.headline || 'Découvre notre partenaire')
    .setDescription(c.body || null)
    .setURL(c.trackedUrl)
    .setFooter({ text: 'Sponsorisé · WeeAds' })

  const creative = c.creatives?.find((cr) => cr.assetUrl)
  if (creative?.assetUrl) embed.setImage(creative.assetUrl)

  await channel.send({
    embeds: [embed],
    components: [
      {
        type: 1,
        components: [{ type: 2, style: 5, label: c.ctaText || 'En savoir plus', url: c.trackedUrl }],
      },
    ],
  })

  // Une impression par diffusion (audience du salon impossible à mesurer
  // individuellement sans intents privilégiés — modèle 1 post = 1 impression).
  await api('POST', '/impressions', { events: [{ campaignId: c.campaignId, ref: `discord-${CHANNEL_ID}` }] })
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

client.once('ready', async () => {
  console.log(`[WeeAds] Connecté en tant que ${client.user.tag}`)
  await refresh(client)
  await postAd(client)
  setInterval(() => refresh(client), 5 * 60 * 1000)
  setInterval(() => postAd(client), frequencyMs)
})

client.login(DISCORD_TOKEN)
