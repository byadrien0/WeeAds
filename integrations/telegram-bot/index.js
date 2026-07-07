/**
 * Bot Telegram WeeAds — poste un message sponsorisé dans un canal à intervalle
 * régulier et reporte l'impression. Aucune dépendance (API Bot Telegram + fetch).
 *
 * Démarrage : cp .env.example .env && npm start
 */
const {
  TELEGRAM_TOKEN,
  TELEGRAM_CHAT_ID,
  WEEADS_API_KEY,
  WEEADS_API_URL = 'https://adnow-production.up.railway.app/api/v1',
  POST_FREQUENCY_SECONDS = '21600',
} = process.env

if (!TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID || !WEEADS_API_KEY?.startsWith('wa_live_')) {
  console.error('[WeeAds] TELEGRAM_TOKEN, TELEGRAM_CHAT_ID et WEEADS_API_KEY (wa_live_...) requis (.env).')
  process.exit(1)
}

const API = WEEADS_API_URL.replace(/\/+$/, '')
const H = { Authorization: `Bearer ${WEEADS_API_KEY}`, 'Content-Type': 'application/json' }
const freq = Math.max(300, parseInt(POST_FREQUENCY_SECONDS, 10) || 21600) * 1000

let campaigns = []
let rotation = 0

async function weeads(method, path, body) {
  try {
    const r = await fetch(`${API}${path}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined })
    return r.ok ? r.json() : null
  } catch {
    return null
  }
}

async function refresh() {
  await weeads('POST', '/ping', { version: 'telegram' })
  const d = await weeads('GET', '/campaigns')
  if (d?.campaigns) campaigns = d.campaigns
}

async function postAd() {
  if (campaigns.length === 0) return
  const c = campaigns[rotation % campaigns.length]
  rotation++

  const text = `*${(c.headline || 'Notre partenaire').replace(/[*_`[]/g, '')}*\n${c.body ?? ''}`
  await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: [[{ text: c.ctaText || 'En savoir plus', url: c.trackedUrl }]] },
    }),
  }).catch(() => {})

  await weeads('POST', '/impressions', { events: [{ campaignId: c.campaignId, ref: `telegram-${TELEGRAM_CHAT_ID}` }] })
}

;(async () => {
  await refresh()
  await postAd()
  setInterval(refresh, 5 * 60 * 1000)
  setInterval(postAd, freq)
  console.log('[WeeAds] Bot Telegram démarré.')
})()
