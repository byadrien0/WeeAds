/*!
 * WeeAds SDK v1 — monétisation de sites web.
 * Usage :
 *   <script src="https://adnow-production.up.railway.app/sdk/weeads.js" data-key="wa_live_..." async></script>
 *   <div class="weeads-slot" data-format="native"></div>
 * Formats : native (défaut) | banner
 * Docs : https://adnow-production.up.railway.app/developpeurs
 */
(function () {
  'use strict'

  var script = document.currentScript
  if (!script) return
  var API_KEY = script.getAttribute('data-key')
  if (!API_KEY || (API_KEY.indexOf('wa_live_') !== 0 && API_KEY.indexOf('adn_live_') !== 0)) {
    console.warn('[WeeAds] data-key manquant ou invalide sur la balise <script>.')
    return
  }
  var API_BASE = (function () {
    try {
      return new URL(script.src).origin + '/api/v1'
    } catch (e) {
      return 'https://adnow-production.up.railway.app/api/v1'
    }
  })()

  // Identifiant visiteur anonyme (frequency capping côté serveur) — aucun
  // cookie tiers, pas de données personnelles.
  function visitorRef() {
    try {
      var ref = localStorage.getItem('weeads_ref')
      if (!ref) {
        ref = 'web-' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36)
        localStorage.setItem('weeads_ref', ref)
      }
      return ref
    } catch (e) {
      return 'web-session-' + Math.random().toString(36).slice(2, 10)
    }
  }

  function esc(s) {
    var d = document.createElement('div')
    d.textContent = s == null ? '' : String(s)
    return d.innerHTML
  }

  function renderNative(slot, ad) {
    var img = ad.imageUrl
      ? '<img src="' + esc(ad.imageUrl) + '" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none">'
      : ''
    slot.innerHTML =
      '<a href="' + esc(ad.clickUrl) + '" target="_blank" rel="noopener sponsored" style="display:flex;gap:14px;align-items:center;padding:14px;border:1px solid rgba(0,0,0,.1);border-radius:14px;text-decoration:none;color:inherit;font-family:inherit;background:inherit">' +
      img +
      '<span style="min-width:0">' +
      '<span style="display:block;font-weight:700;font-size:14px;line-height:1.3">' + esc(ad.headline || '') + '</span>' +
      (ad.body ? '<span style="display:block;font-size:13px;opacity:.75;margin-top:3px;line-height:1.4">' + esc(ad.body) + '</span>' : '') +
      '<span style="display:inline-block;font-size:11px;opacity:.5;margin-top:5px;text-transform:uppercase;letter-spacing:.06em">Sponsorisé · WeeAds</span>' +
      '</span></a>'
  }

  function renderBanner(slot, ad) {
    if (!ad.imageUrl) return renderNative(slot, ad)
    slot.innerHTML =
      '<a href="' + esc(ad.clickUrl) + '" target="_blank" rel="noopener sponsored" style="display:block;position:relative">' +
      '<img src="' + esc(ad.imageUrl) + '" alt="' + esc(ad.headline || 'Publicité') + '" style="width:100%;border-radius:12px;display:block">' +
      '<span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,.55);color:#fff;font-size:10px;padding:3px 8px;border-radius:999px;font-family:sans-serif">WeeAds</span>' +
      '</a>'
  }

  function reportImpressions(events) {
    if (!events.length) return
    fetch(API_BASE + '/impressions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: events }),
      keepalive: true,
    }).catch(function () {})
  }

  function init() {
    var slots = document.querySelectorAll('.weeads-slot')
    if (!slots.length) return

    fetch(API_BASE + '/campaigns', { headers: { Authorization: 'Bearer ' + API_KEY } })
      .then(function (res) { return res.ok ? res.json() : null })
      .then(function (data) {
        var campaigns = (data && data.campaigns) || []
        if (!campaigns.length) return

        var ref = visitorRef()
        var events = []

        slots.forEach(function (slot, i) {
          var c = campaigns[i % campaigns.length]
          var creative = (c.creatives && c.creatives[0]) || {}
          var ad = {
            headline: c.headline,
            body: c.body,
            ctaText: c.ctaText,
            clickUrl: c.trackedUrl,
            imageUrl: creative.assetUrl || null,
          }
          var format = slot.getAttribute('data-format') || 'native'
          if (format === 'banner') renderBanner(slot, ad)
          else renderNative(slot, ad)
          events.push({ campaignId: c.campaignId, ref: ref })
        })

        // Report groupé après rendu (viewability minimale : slot dans le DOM).
        reportImpressions(events)
      })
      .catch(function () {})
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
