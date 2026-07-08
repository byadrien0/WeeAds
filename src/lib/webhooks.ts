import { hmacSha256Hex } from '@/lib/crypto'
import { decryptSecret } from '@/lib/crypto'
import { assertPublicHttpUrl } from '@/lib/net-guard'

/**
 * Fire-and-forget signed webhook delivery. Failures are swallowed (best-effort) so they never
 * block the calling request; publishers should treat webhooks as a convenience layer on top of
 * polling GET /api/v1/campaigns.
 *
 * Anti-SSRF : l'URL est fournie par l'éditeur — on vérifie qu'elle ne vise pas le
 * réseau interne (résolution DNS + refus des IP privées) AVANT tout fetch.
 */
export async function dispatchWebhook(
  webhookUrl: string,
  webhookSecretEnc: string | null,
  event: string,
  payload: Record<string, unknown>
) {
  try {
    await assertPublicHttpUrl(webhookUrl) // lève si URL interne/non http(s)
    const body = JSON.stringify({ event, payload, ts: Date.now() })
    const secret = webhookSecretEnc ? decryptSecret(webhookSecretEnc) : ''
    const signature = secret ? hmacSha256Hex(secret, body) : ''

    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-WeeAds-Signature': signature,
        'X-WeeAds-Event': event,
      },
      body,
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    // Best-effort delivery only.
  }
}
