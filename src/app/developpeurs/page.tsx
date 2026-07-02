import Link from 'next/link'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { ArrowRight } from 'lucide-react'

export const metadata = { title: 'Documentation API' }

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-control border border-[var(--border)] bg-[var(--control)] p-4 text-xs leading-relaxed">
      <code>{children}</code>
    </pre>
  )
}

export default function DevelopersPage() {
  return (
    <>
      <SiteNav />
      <main className="py-16">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_2fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-1 text-sm">
              {['Authentification', 'Heartbeat', 'Récupérer les campagnes', 'Reporter des impressions', 'Suivi des clics', 'Webhooks', 'Exemples par plateforme'].map((t) => (
                <div key={t} className="text-muted">
                  {t}
                </div>
              ))}
            </div>
          </aside>

          <div className="max-w-2xl space-y-14">
            <div>
              <h1 className="page-heading-title text-3xl">API Adnow</h1>
              <p className="mt-3 text-muted">
                Une API REST générique et des webhooks signés te permettent de connecter n'importe quel jeu, site
                ou app à Adnow — sans plugin dédié à installer. Crée d'abord un{' '}
                <Link href="/dashboard/placements/nouveau" className="text-[var(--brand)] underline">
                  placement
                </Link>{' '}
                pour obtenir ta clé API.
              </p>
            </div>

            <section>
              <h2 className="section-title text-lg">Authentification</h2>
              <p className="mt-2 text-sm text-muted">
                Toutes les requêtes utilisent ta clé API en en-tête <code>Authorization</code>. Ne l'expose jamais
                côté client (navigateur, code source public).
              </p>
              <Code>{`Authorization: Bearer adn_live_xxxxxxxxxxxxxxxxxxxx`}</Code>
            </section>

            <section>
              <h2 className="section-title text-lg">Heartbeat</h2>
              <p className="mt-2 text-sm text-muted">
                Envoie un ping régulier (toutes les 5-10 minutes) pour activer ton placement et améliorer ton
                score de régularité (boost).
              </p>
              <Code>{`curl -X POST https://adnow.online/api/v1/ping \\
  -H "Authorization: Bearer adn_live_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{"playerCount": 42, "version": "1.20.4"}'`}</Code>
            </section>

            <section>
              <h2 className="section-title text-lg">Récupérer les campagnes actives</h2>
              <Code>{`GET https://adnow.online/api/v1/campaigns
Authorization: Bearer adn_live_xxx

# Réponse
{
  "campaigns": [
    {
      "campaignId": "clx123",
      "type": "TEXT",
      "headline": "Rejoins le serveur SkyWars !",
      "body": "Nouvelle saison disponible.",
      "ctaText": "Jouer",
      "trackedUrl": "https://adnow.online/r/abc123?p=placementId",
      "creatives": []
    }
  ]
}`}</Code>
              <p className="mt-2 text-sm text-muted">
                Affiche toujours <code>trackedUrl</code> comme lien cliquable — c'est cette URL qui compte le
                clic et redirige vers la destination réelle. Ne reconstruis jamais l'URL cible toi-même.
              </p>
            </section>

            <section>
              <h2 className="section-title text-lg">Reporter des impressions</h2>
              <p className="mt-2 text-sm text-muted">
                Envoie un événement par affichage réel de la campagne, avec un identifiant pseudonymisé du
                joueur/visiteur (<code>ref</code>) — jamais son adresse IP ou son email en clair.
              </p>
              <Code>{`POST https://adnow.online/api/v1/impressions
Authorization: Bearer adn_live_xxx
Content-Type: application/json

{
  "events": [
    { "campaignId": "clx123", "ref": "sha256(playerUUID)" }
  ]
}`}</Code>
            </section>

            <section>
              <h2 className="section-title text-lg">Suivi des clics</h2>
              <p className="mt-2 text-sm text-muted">
                Le suivi des clics est automatique : redirige simplement l'utilisateur vers <code>trackedUrl</code>{' '}
                fourni par l'API. Adnow enregistre le clic puis redirige vers la vraie destination.
              </p>
            </section>

            <section>
              <h2 className="section-title text-lg">Webhooks</h2>
              <p className="mt-2 text-sm text-muted">
                Configure une URL de webhook sur ton placement pour être notifié en temps réel plutôt que de
                sonder l'API. Chaque requête est signée en HMAC-SHA256.
              </p>
              <Code>{`X-Adnow-Signature: <hmac_sha256(body, ton_secret_webhook)>
X-Adnow-Event: campaign.available

{"event":"campaign.available","payload":{"campaignId":"clx123"},"ts":1732000000000}`}</Code>
            </section>

            <section>
              <h2 className="section-title text-lg">Exemples par plateforme</h2>

              <p className="mt-4 text-sm font-medium">Minecraft (plugin Java / Spigot-Paper)</p>
              <Code>{`HttpClient client = HttpClient.newHttpClient();
HttpRequest req = HttpRequest.newBuilder()
  .uri(URI.create("https://adnow.online/api/v1/campaigns"))
  .header("Authorization", "Bearer " + apiKey)
  .GET().build();
HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
// Parse le JSON puis Bukkit.broadcastMessage(campaign.headline)`}</Code>

              <p className="mt-4 text-sm font-medium">FiveM (Lua)</p>
              <Code>{`PerformHttpRequest('https://adnow.online/api/v1/campaigns', function(status, body)
  local data = json.decode(body)
  -- diffuser data.campaigns[1] dans le chat ou un affichage in-game
end, 'GET', '', { ['Authorization'] = 'Bearer ' .. apiKey })`}</Code>

              <p className="mt-4 text-sm font-medium">Site web (widget JS)</p>
              <Code>{`<script>
  fetch('https://adnow.online/api/v1/campaigns', {
    headers: { Authorization: 'Bearer adn_live_xxx' }
  })
    .then(r => r.json())
    .then(({ campaigns }) => {
      if (!campaigns[0]) return
      const el = document.getElementById('adnow-slot')
      el.innerHTML = \`<a href="\${campaigns[0].trackedUrl}">\${campaigns[0].headline}</a>\`
    })
</script>
<div id="adnow-slot"></div>`}</Code>

              <p className="mt-4 text-sm font-medium">Discord (bot Node.js)</p>
              <Code>{`const res = await fetch('https://adnow.online/api/v1/campaigns', {
  headers: { Authorization: \`Bearer \${process.env.ADNOW_API_KEY}\` },
})
const { campaigns } = await res.json()
if (campaigns[0]) channel.send(\`📢 \${campaigns[0].headline} — \${campaigns[0].trackedUrl}\`)`}</Code>
            </section>

            <Link href="/inscription?role=editeur" className="btn btn-primary">
              Obtenir ma clé API <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
