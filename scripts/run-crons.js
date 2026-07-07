#!/usr/bin/env node
// Déclenche TOUTES les routes cron d'WeeAds (stats, boost, commissions, fraude).
// Usage : CRON_SECRET=xxx BASE_URL=https://adnow-production.up.railway.app node scripts/run-crons.js
// Optionnel : node scripts/run-crons.js stats fraud   (sous-ensemble)

const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
const secret = process.env.CRON_SECRET

if (!secret) {
  console.error('CRON_SECRET is required')
  process.exit(1)
}

const ALL = ['stats', 'boost', 'commissions', 'fraud', 'weekly-digest']
const selected = process.argv.slice(2).filter((j) => ALL.includes(j))
const jobs = selected.length > 0 ? selected : ALL

async function run() {
  let failed = false
  for (const job of jobs) {
    const path = `/api/cron/${job}`
    try {
      const res = await fetch(`${baseUrl}${path}`, { method: 'POST', headers: { 'x-cron-secret': secret } })
      const data = await res.json().catch(() => ({}))
      console.log(path, res.status, data)
      if (!res.ok) failed = true
    } catch (err) {
      console.error(path, 'ERREUR', err.message)
      failed = true
    }
  }
  if (failed) process.exit(1)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
