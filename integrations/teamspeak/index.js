/**
 * WeeAds pour TeamSpeak 3 — messages sponsorisés dans le chat serveur via
 * ServerQuery, rémunérés à l'impression.
 *
 * Démarrage :
 *   cp .env.example .env   (puis remplis la connexion ServerQuery + la clé WeeAds)
 *   npm install && npm start
 */
import { TeamSpeak, QueryProtocol } from 'ts3-nodejs-library'

const {
  TS_HOST = '127.0.0.1',
  TS_QUERY_PORT = '10011',
  TS_SERVER_PORT = '9987',
  TS_USERNAME = 'serveradmin',
  TS_PASSWORD,
  WEEADS_API_KEY,
  WEEADS_API_URL = 'https://adnow-production.up.railway.app/api/v1',
  POST_FREQUENCY_SECONDS = '3600',
} = process.env

if (!TS_PASSWORD || !WEEADS_API_KEY?.startsWith('wa_live_')) {
  console.error('[WeeAds] TS_PASSWORD et WEEADS_API_KEY (wa_live_...) sont requis (.env).')
  process.exit(1)
}

const API = WEEADS_API_URL.replace(/\/+$/, '')
const HEADERS = { Authorization: `Bearer ${WEEADS_API_KEY}`, 'Content-Type': 'application/json' }
const frequencyMs = Math.max(300, parseInt(POST_FREQUENCY_SECONDS, 10) || 3600) * 1000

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

async function main() {
  const ts = await TeamSpeak.connect({
    host: TS_HOST,
    protocol: QueryProtocol.RAW,
    queryport: parseInt(TS_QUERY_PORT, 10),
    serverport: parseInt(TS_SERVER_PORT, 10),
    username: TS_USERNAME,
    password: TS_PASSWORD,
    nickname: 'WeeAds',
  })
  console.log('[WeeAds] Connecté au ServerQuery TeamSpeak.')

  async function refresh() {
    const clients = await ts.clientList({ clientType: 0 }).catch(() => [])
    await api('POST', '/ping', { playerCount: clients.length, version: 'teamspeak3' })
    const data = await api('GET', '/campaigns')
    if (data?.campaigns) campaigns = data.campaigns
    return clients
  }

  async function postAd() {
    const clients = await refresh()
    if (campaigns.length === 0 || clients.length === 0) return

    const c = campaigns[rotation % campaigns.length]
    rotation++

    const text = `[b][Pub][/b] ${c.headline ?? ''}${c.body ? ' — ' + c.body : ''} [url=${c.trackedUrl}]${c.ctaText ?? 'En savoir plus'}[/url]`
    await ts.sendTextMessage(0, 3, text) // 3 = message serveur (tout le monde)

    // Une impression par client connecté (ref = identité unique TS).
    const events = clients.map((cl) => ({
      campaignId: c.campaignId,
      ref: cl.uniqueIdentifier ?? `clid-${cl.clid}`,
    }))
    await api('POST', '/impressions', { events })
  }

  await refresh()
  await postAd()
  setInterval(postAd, frequencyMs)
}

main().catch((err) => {
  console.error('[WeeAds] Erreur fatale :', err.message)
  process.exit(1)
})
