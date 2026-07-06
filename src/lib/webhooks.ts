import { hmacSha256Hex } from '@/lib/crypto'
import { decryptSecret } from '@/lib/crypto'

/**
 * Fire-and-forget signed webhook delivery. Failures are swallowed (best-effort) so they never
 * block the calling request; publishers should treat webhooks as a convenience layer on top of
 * polling GET /api/v1/campaigns.
 */
export async function dispatchWebhook(
  webhookUrl: string,
  webhookSecretEnc: string | null,
  event: string,
  payload: Record<string, unknown>
) {
  try {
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
