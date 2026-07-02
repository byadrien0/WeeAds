#!/usr/bin/env node
// Triggers the boost + affiliate commission recompute cron routes.
// Usage: CRON_SECRET=xxx BASE_URL=https://adnow.online node scripts/recompute-boost.js

const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
const secret = process.env.CRON_SECRET

if (!secret) {
  console.error('CRON_SECRET is required')
  process.exit(1)
}

async function run() {
  for (const path of ['/api/cron/boost', '/api/cron/commissions']) {
    const res = await fetch(`${baseUrl}${path}`, { method: 'POST', headers: { 'x-cron-secret': secret } })
    const data = await res.json().catch(() => ({}))
    console.log(path, res.status, data)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
