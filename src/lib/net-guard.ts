import { lookup } from 'node:dns/promises'

/**
 * Anti-SSRF : empêche les URL fournies par les éditeurs (webhooks) de viser le
 * réseau interne (métadonnées cloud, base de données, localhost…).
 *
 * On vérifie le schéma (http/https uniquement) puis on RÉSOUT le nom d'hôte et
 * on refuse toute adresse IP privée/loopback/link-local/réservée — ce qui bloque
 * aussi les attaques par nom de domaine pointant vers de l'interne (DNS rebinding).
 */

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.')
  if (parts.length !== 4) return null
  let n = 0
  for (const p of parts) {
    const v = Number(p)
    if (!Number.isInteger(v) || v < 0 || v > 255) return null
    n = n * 256 + v
  }
  return n >>> 0
}

function inCidr(ipInt: number, base: string, bits: number): boolean {
  const baseInt = ipv4ToInt(base)!
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0
  return (ipInt & mask) === (baseInt & mask)
}

/** Plages IPv4 non routables publiquement (à refuser). */
const V4_BLOCKS: [string, number][] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10], // CGNAT
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local (inclut 169.254.169.254 métadonnées cloud)
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // réservé
]

function isBlockedIPv4(ip: string): boolean {
  const n = ipv4ToInt(ip)
  if (n === null) return false
  return V4_BLOCKS.some(([base, bits]) => inCidr(n, base, bits))
}

function isBlockedIPv6(ip: string): boolean {
  const addr = ip.toLowerCase().replace(/^\[|\]$/g, '')
  if (addr === '::1' || addr === '::') return true // loopback / unspecified
  if (addr.startsWith('fc') || addr.startsWith('fd')) return true // ULA fc00::/7
  if (addr.startsWith('fe8') || addr.startsWith('fe9') || addr.startsWith('fea') || addr.startsWith('feb'))
    return true // link-local fe80::/10
  if (addr.startsWith('ff')) return true // multicast
  // IPv4-mapped (::ffff:a.b.c.d) : vérifier la partie IPv4.
  const mapped = addr.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (mapped) return isBlockedIPv4(mapped[1])
  return false
}

function isBlockedIp(ip: string): boolean {
  return ip.includes(':') ? isBlockedIPv6(ip) : isBlockedIPv4(ip)
}

/** Noms d'hôtes internes évidents, refusés sans même résoudre. */
function isBlockedHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, '')
  if (h === 'localhost') return true
  if (h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true
  return false
}

/** Vrai si l'URL est http(s) bien formée. */
export function isHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Lève une erreur si l'URL n'est pas une cible publique légitime.
 * À appeler avant tout fetch vers une URL contrôlée par un utilisateur.
 */
export async function assertPublicHttpUrl(raw: string): Promise<void> {
  const u = new URL(raw) // lève si malformée
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('URL_SCHEME_BLOCKED')
  }
  const host = u.hostname
  if (isBlockedHostname(host)) throw new Error('URL_HOST_BLOCKED')

  // Hôte littéral IP : vérification directe.
  const literalIp = host.replace(/^\[|\]$/g, '')
  if (/^\d+\.\d+\.\d+\.\d+$/.test(literalIp) || literalIp.includes(':')) {
    if (isBlockedIp(literalIp)) throw new Error('URL_IP_BLOCKED')
    return
  }

  // Nom de domaine : résoudre et refuser si UNE adresse pointe vers l'interne.
  const results = await lookup(host, { all: true })
  if (results.length === 0) throw new Error('URL_DNS_EMPTY')
  for (const { address } of results) {
    if (isBlockedIp(address)) throw new Error('URL_IP_BLOCKED')
  }
}

/**
 * Contrôle synchrone rapide (feedback immédiat à la saisie) : refuse les schémas
 * non http(s), localhost et les IP littérales privées. La garantie forte reste
 * `assertPublicHttpUrl` (résolution DNS) appliquée avant l'envoi réel.
 */
export function isObviouslyBlockedUrl(raw: string): boolean {
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    return true
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return true
  const host = u.hostname
  if (isBlockedHostname(host)) return true
  const literalIp = host.replace(/^\[|\]$/g, '')
  if (/^\d+\.\d+\.\d+\.\d+$/.test(literalIp) || literalIp.includes(':')) return isBlockedIp(literalIp)
  return false
}
