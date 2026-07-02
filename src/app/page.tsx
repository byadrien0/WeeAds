import Link from 'next/link'
import { ArrowRight, Gamepad2, Globe2, MessageSquare, Smartphone, TrendingUp, ShieldCheck, Zap, Users } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

const stats = [
  { value: '4', label: 'formats de campagne' },
  { value: '<5 min', label: 'pour lancer une campagne' },
  { value: '100%', label: 'des gains reversés selon ton boost' },
  { value: '0€', label: "frais d'intégration éditeur" },
]

const formats = [
  { icon: MessageSquare, title: 'Texte', desc: 'Messages sponsorisés dans le chat, un salon Discord ou une notification in-app.' },
  { icon: Globe2, title: 'Bannière', desc: 'Visuels statiques adaptés à ton site, ton app ou ton launcher de jeu.' },
  { icon: Zap, title: 'Vidéo', desc: 'Spots courts diffusés entre deux sessions ou en pré-roll.' },
  { icon: TrendingUp, title: 'Offre récompensée', desc: 'Le joueur gagne une récompense en interagissant avec la campagne.' },
]

const platforms = [
  { icon: Gamepad2, title: 'Serveurs de jeu', desc: 'Minecraft, FiveM, Rust, ARK, Roblox, CS2, GMod, TeamSpeak…' },
  { icon: Globe2, title: 'Sites & blogs', desc: 'Widget JS léger, compatible avec n\'importe quel site.' },
  { icon: Smartphone, title: 'Applications', desc: 'SDK et API REST pour mobile, desktop ou launcher.' },
  { icon: Users, title: 'Discord', desc: 'Bot officiel pour diffuser tes campagnes dans tes salons.' },
]

export default function HomePage() {
  return (
    <>
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-brand-gradient-soft" />
          <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand-gradient opacity-[0.14] blur-[120px]" />

          <div className="shell flex flex-col items-center pb-24 pt-24 text-center">
            <span className="badge badge-brand anim-fade-in">
              <Zap size={13} /> Nouvelle génération de régie pour créateurs
            </span>

            <h1 className="page-heading-title anim-fade-up mt-6 max-w-3xl text-5xl">
              La pub qui paie vraiment tes <span className="text-gradient">serveurs, sites et communautés</span>
            </h1>

            <p className="anim-fade-up mt-6 max-w-xl text-lg text-muted" style={{ animationDelay: '0.05s' }}>
              Adnow connecte annonceurs et créateurs : campagnes texte, bannière, vidéo ou offre, diffusées sur
              n'importe quel jeu, site, app ou Discord — avec un système de boost qui augmente ta rémunération.
            </p>

            <div className="anim-fade-up mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: '0.1s' }}>
              <Link href="/inscription?role=editeur" className="btn btn-primary h-12 px-6 text-[15px]">
                Monétiser mon audience <ArrowRight size={16} />
              </Link>
              <Link href="/inscription?role=annonceur" className="btn btn-secondary h-12 px-6 text-[15px]">
                Lancer une campagne
              </Link>
            </div>

            <div className="anim-fade-up mt-16 grid w-full max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4" style={{ animationDelay: '0.15s' }}>
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="metric-value text-gradient">{s.value}</div>
                  <div className="mt-1 text-xs text-muted">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Formats */}
        <section className="border-t border-[var(--border)] py-24">
          <div className="shell">
            <div className="mb-12 max-w-xl">
              <span className="badge">Formats</span>
              <h2 className="page-heading-title mt-4 text-3xl">Un format pour chaque plateforme</h2>
              <p className="mt-3 text-muted">
                Chaque campagne peut combiner plusieurs formats et s'adapter automatiquement au type de placement
                (serveur de jeu, site, app, Discord) sur lequel elle est diffusée.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {formats.map((f) => (
                <div key={f.title} className="card card-hover p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-control bg-brand-gradient">
                    <f.icon size={18} className="text-white" />
                  </div>
                  <div className="section-title">{f.title}</div>
                  <p className="mt-2 text-sm text-muted">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platforms */}
        <section className="border-t border-[var(--border)] py-24">
          <div className="shell">
            <div className="mb-12 max-w-xl">
              <span className="badge">Intégrations</span>
              <h2 className="page-heading-title mt-4 text-3xl">Branche n'importe quelle plateforme</h2>
              <p className="mt-3 text-muted">
                Notre API générique et nos webhooks signés couvrent tous les jeux, sites et apps — avec des
                exemples de code prêts à l'emploi pour Minecraft, FiveM, Discord, ou n'importe quel site web.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {platforms.map((p) => (
                <div key={p.title} className="card card-hover p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-control border border-[var(--border)]">
                    <p.icon size={18} className="text-[var(--brand)]" />
                  </div>
                  <div className="section-title">{p.title}</div>
                  <p className="mt-2 text-sm text-muted">{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link href="/developpeurs" className="btn btn-secondary">
                Voir la documentation API <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* Boost */}
        <section className="border-t border-[var(--border)] py-24">
          <div className="shell grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="badge badge-brand">
                <TrendingUp size={13} /> Boost de rémunération
              </span>
              <h2 className="page-heading-title mt-4 text-3xl">Plus tu performes, plus tu gagnes</h2>
              <p className="mt-4 text-muted">
                Ton taux de rémunération de base est multiplié automatiquement selon ta qualité d'audience : taux
                de clic, régularité, volume d'impressions, ancienneté et parrainages actifs.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  'Bonus de performance basé sur ton CTR par rapport à la moyenne du réseau',
                  'Paliers de volume : Bronze → Argent → Or → Platine → Diamant',
                  'Bonus de régularité pour les placements actifs sans interruption',
                  "Bonus de parrainage : chaque éditeur actif que tu invites augmente ton boost",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gradient" />
                    <span className="text-muted">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel p-8">
              <div className="flex items-center justify-between">
                <span className="section-title">Ton score de boost</span>
                <span className="badge badge-success">+32%</span>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  { label: 'Performance (CTR)', value: 78 },
                  { label: 'Régularité', value: 92 },
                  { label: 'Volume (palier Or)', value: 64 },
                  { label: 'Parrainage', value: 40 },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1.5 flex justify-between text-xs text-muted">
                      <span>{row.label}</span>
                      <span>{row.value}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--control)]">
                      <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${row.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trust */}
        <section className="border-t border-[var(--border)] py-24">
          <div className="shell grid gap-6 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Sécurité by design', desc: 'Clés API hashées, secrets chiffrés AES-256, modération de chaque campagne.' },
              { icon: Users, title: 'Programme d\'affiliation', desc: 'Invite d\'autres créateurs et annonceurs, touche une commission sur leur activité.' },
              { icon: TrendingUp, title: 'Analytics en temps réel', desc: 'Impressions, clics, CTR et revenus détaillés par placement et par campagne.' },
            ].map((f) => (
              <div key={f.title} className="card p-6">
                <f.icon size={20} className="text-[var(--brand)]" />
                <div className="section-title mt-3">{f.title}</div>
                <p className="mt-2 text-sm text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--border)] py-24">
          <div className="shell">
            <div className="panel flex flex-col items-center gap-6 p-12 text-center">
              <h2 className="page-heading-title text-3xl">Prêt à rejoindre Adnow ?</h2>
              <p className="max-w-lg text-muted">
                Crée ton compte en quelques secondes et lance ta première campagne ou ton premier placement dès
                aujourd'hui.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/inscription" className="btn btn-primary h-12 px-6 text-[15px]">
                  Créer un compte gratuitement <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
