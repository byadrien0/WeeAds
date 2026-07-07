import Link from 'next/link'
import { HelpCircle, ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export const metadata = { title: 'FAQ — Questions fréquentes' }

const sections: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: 'Paiements & gains',
    items: [
      {
        q: 'Comment suis-je payé en tant qu’éditeur ?',
        a: "Chaque impression et chaque clic légitime crédite ton portefeuille WeeAds (70% de la dépense annonceur, multiplié par ton boost). Tu peux demander un retrait dès 10€ par Stripe, PayPal, virement bancaire ou crypto. Les retraits sont traités sous 72h ouvrées.",
      },
      {
        q: 'C’est quoi exactement le boost de rémunération ?',
        a: "Un multiplicateur appliqué à tes gains, recalculé chaque nuit à partir de 4 critères : ton CTR par rapport à la moyenne du réseau, ta régularité de diffusion, ton palier de volume (Bronze → Diamant) et tes parrainages actifs. Le détail de ton score est visible dans Dashboard → Boost.",
      },
      {
        q: 'Pourquoi certains gains sont-ils en attente ?',
        a: "Les gains issus d'un trafic présentant des signaux inhabituels peuvent être placés en vérification quelques jours, le temps de confirmer qu'il s'agit d'impressions et de clics légitimes. C'est ce qui garantit aux annonceurs un trafic propre — et donc des CPM élevés pour tout le monde.",
      },
      {
        q: 'Dois-je déclarer mes revenus WeeAds ?',
        a: "Oui. Les revenus versés par WeeAds sont imposables dans ton pays de résidence fiscale. Selon ton statut (particulier, auto-entrepreneur, société), les obligations diffèrent — consulte un professionnel. WeeAds fournit un récapitulatif annuel de tes gains.",
      },
    ],
  },
  {
    title: 'Campagnes & modération',
    items: [
      {
        q: 'Combien de temps prend la modération d’une campagne ?',
        a: "Chaque campagne est vérifiée manuellement avant diffusion, généralement sous 24h ouvrées. En cas de refus, le motif t'est notifié et le budget est intégralement remboursé.",
      },
      {
        q: 'Quels contenus publicitaires sont interdits ?',
        a: "Contenus illégaux, trompeurs, pour adultes, jeux d'argent non licenciés, crypto-arnaques, logiciels malveillants, et tout contenu inadapté à une audience jeune. Le détail complet est dans notre politique de contenu publicitaire.",
      },
      {
        q: 'Puis-je choisir précisément où ma campagne est diffusée ?',
        a: "Oui : par plateforme (serveurs de jeux, sites, apps, Discord), par catégorie, et par pays. Les éditeurs choisissent aussi ce qu'ils acceptent — une diffusion n'a lieu que si les deux parties sont compatibles.",
      },
      {
        q: 'Quels formats de campagne sont disponibles ?',
        a: "Texte (chat, salon Discord, notification), bannière image, vidéo et offre récompensée. Une même campagne peut combiner plusieurs formats : chaque placement affiche automatiquement le format qu'il supporte.",
      },
    ],
  },
  {
    title: 'Intégrations & technique',
    items: [
      {
        q: 'Comment brancher mon serveur Minecraft ?',
        a: "Crée un placement de type « Serveur de jeu » dans ton dashboard, télécharge le plugin WeeAds prêt à l'emploi, dépose-le et colle ta clé. Le placement passe au vert dès le premier ping. Chaque plateforme a son guide pas à pas dans la page Plateformes.",
      },
      {
        q: 'Et mon site web ou mon application ?',
        a: "Pour un site : un snippet JavaScript léger à coller avant </body>. Pour une app : notre API REST documentée (authentification par clé, endpoints campagnes et impressions). Des exemples prêts à l'emploi sont fournis pour chaque plateforme.",
      },
      {
        q: 'Ma clé API a fuité, que faire ?',
        a: "Va dans Dashboard → Placements → ton placement → « Régénérer la clé ». L'ancienne clé est immédiatement révoquée. Les clés sont stockées hashées chez nous : personne, pas même l'équipe WeeAds, ne peut relire ta clé actuelle.",
      },
      {
        q: 'Y a-t-il des webhooks ?',
        a: "Oui, signés HMAC-SHA256 : campagne approuvée/refusée, nouveau gain, retrait traité… La configuration se fait dans Dashboard → Intégrations.",
      },
    ],
  },
  {
    title: 'Compte & affiliation',
    items: [
      {
        q: 'Comment fonctionne le programme d’affiliation ?',
        a: "Ton lien de parrainage est dans Dashboard → Affiliation. Tu touches 5% des gains de chaque éditeur parrainé et 5% des dépenses de chaque annonceur parrainé, à vie. La commission est financée par la marge WeeAds : ton filleul ne perd rien.",
      },
      {
        q: 'Puis-je être à la fois éditeur et annonceur ?',
        a: "Oui, avec le même compte. Beaucoup de créateurs monétisent leur serveur ET font la promotion de leurs projets via WeeAds.",
      },
      {
        q: 'Comment supprimer mon compte et mes données ?',
        a: "Depuis Dashboard → Paramètres, ou en écrivant à legal@weeads.com. Conformément au RGPD, tes données personnelles sont supprimées ; seules les écritures comptables légalement obligatoires sont conservées pendant la durée légale.",
      },
    ],
  },
]

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: sections.flatMap((s) =>
    s.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    }))
  ),
}

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-20">
          <div className="blob blob-lilac blob-float right-[6%] top-[50px] hidden h-[120px] w-[120px] lg:block" />
          <div className="shell">
            <span className="eyebrow">
              <HelpCircle size={13} /> FAQ
            </span>
            <h1 className="page-heading-title mt-5 max-w-2xl">
              Les réponses, <span className="highlight-mint">sans détour</span>
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              Paiements, modération, intégrations, compte : tout ce qu&apos;on nous demande le plus souvent.
            </p>
          </div>
        </section>

        <section className="shell max-w-3xl py-16">
          {sections.map((s) => (
            <div key={s.title} className="mb-12">
              <h2 className="section-title mb-4 text-xl">{s.title}</h2>
              <div className="space-y-3">
                {s.items.map((item) => (
                  <details key={item.q} className="card group p-0">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span className="text-[var(--mint-text)] transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}

          <div className="panel flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="section-title">Pas trouvé ta réponse ?</div>
              <p className="mt-1 text-sm text-muted">Le support répond sous 24h ouvrées.</p>
            </div>
            <Link href="/contact" className="btn btn-primary shrink-0">
              Nous contacter <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
