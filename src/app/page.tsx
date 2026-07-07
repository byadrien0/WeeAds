import Link from 'next/link'
import {
  ArrowRight,
  Sparkles,
  Globe2,
  MessageSquare,
  Smartphone,
  TrendingUp,
  ShieldCheck,
  Zap,
  Users,
  Megaphone,
  Coins,
} from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

const stats = [
  { value: '4', label: 'formats de campagne' },
  { value: '<5 min', label: 'pour brancher un placement' },
  { value: '+32%', label: 'de boost moyen sur les gains' },
  { value: '0€', label: "de frais d'intégration" },
]

const marqueeItems = [
  'Minecraft',
  'FiveM',
  'Rust',
  'Discord',
  'Roblox',
  'CS2',
  'Garry’s Mod',
  'ARK',
  'TeamSpeak',
  'Sites web',
  'Apps iOS',
  'Apps Android',
  'Launchers',
  'Twitch',
]

const steps = [
  {
    num: '1',
    title: 'Crée ton placement',
    desc: 'Serveur de jeu, site, app ou Discord : déclare ton espace en 2 minutes et récupère ta clé API.',
  },
  {
    num: '2',
    title: 'Branche le plugin',
    desc: 'Plugin Minecraft, bot Discord, widget JS ou SDK — les campagnes arrivent toutes seules, déjà modérées.',
  },
  {
    num: '3',
    title: 'Encaisse chaque mois',
    desc: 'Impressions et clics comptés en temps réel, boost appliqué automatiquement, retrait dès 10€.',
  },
]

const formats = [
  { icon: MessageSquare, title: 'Texte', desc: 'Messages sponsorisés dans le chat, un salon Discord ou une notification in-app.' },
  { icon: Globe2, title: 'Bannière', desc: 'Visuels statiques adaptés à ton site, ton app ou ton launcher de jeu.' },
  { icon: Zap, title: 'Vidéo', desc: 'Spots courts diffusés entre deux sessions ou en pré-roll.' },
  { icon: TrendingUp, title: 'Offre récompensée', desc: "L'utilisateur gagne une récompense en interagissant avec la campagne." },
]

export default function HomePage() {
  return (
    <>
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="blob blob-mint blob-float right-[-60px] top-[-40px] h-[260px] w-[260px] opacity-90 sm:right-[6%] sm:top-[80px]" />
          <div className="blob blob-lilac blob-float-slow bottom-[40px] right-[18%] hidden h-[130px] w-[130px] lg:block" />
          <div className="blob blob-soft-mint left-[-120px] top-[220px] h-[340px] w-[340px]" />

          <div className="shell flex flex-col items-start pb-20 pt-20 sm:pt-28">
            <span className="eyebrow anim-fade-in">
              <Zap size={13} /> Régie nouvelle génération
            </span>

            <h1 className="hero-title anim-fade-up mt-7 max-w-4xl">
              Ton audience vaut de l&apos;argent. <span className="highlight-mint">Encaisse-la.</span>
            </h1>

            <p className="anim-fade-up mt-7 max-w-xl text-lg text-muted" style={{ animationDelay: '0.05s' }}>
              Serveur de jeu, site, app ou Discord : WeeAds diffuse des campagnes texte, bannière, vidéo ou offre
              sur ta plateforme — et te paie plus quand ton audience performe. Sérieusement.
            </p>

            <div className="anim-fade-up mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: '0.1s' }}>
              <Link href="/inscription?role=editeur" className="btn btn-primary h-13 px-7 py-3.5 text-[15px]">
                Je monétise mon audience <ArrowRight size={16} />
              </Link>
              <Link href="/inscription?role=annonceur" className="btn btn-secondary h-13 px-7 py-3.5 text-[15px]">
                Je lance une campagne
              </Link>
            </div>

            <div className="anim-fade-up mt-16 grid w-full max-w-3xl grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4" style={{ animationDelay: '0.15s' }}>
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="metric-value">{s.value}</div>
                  <div className="mt-1 text-xs text-muted">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Marquee plateformes */}
        <section className="border-y border-[var(--border)] bg-[var(--bg-elevated)] py-5">
          <div className="marquee">
            <div className="marquee-track">
              {[...marqueeItems, ...marqueeItems].map((item, i) => (
                <span key={`${item}-${i}`} className="flex items-center gap-3 whitespace-nowrap font-display text-sm font-bold text-[var(--text-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint-strong" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Double audience */}
        <section className="shell grid gap-5 py-24 lg:grid-cols-2">
          <div className="block-deep relative overflow-hidden p-9 sm:p-11">
            <div className="blob blob-mint bottom-[-50px] right-[-50px] h-[180px] w-[180px] opacity-30" />
            <Coins size={26} className="text-mint" />
            <h2 className="page-heading-title mt-5 text-3xl text-white">Tu as une communauté ?</h2>
            <p className="text-muted mt-4 max-w-md text-[15px] leading-relaxed">
              5 joueurs ou 50 000 : chaque impression compte. Branche ton serveur, ton site ou ton app,
              choisis les campagnes qui te ressemblent, et laisse tourner. Tu gardes le contrôle total
              sur ce qui s&apos;affiche chez toi.
            </p>
            <Link href="/editeurs" className="btn btn-mint mt-8">
              Devenir éditeur <ArrowRight size={15} />
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-panel border border-[var(--border)] bg-lilac-soft p-9 sm:p-11">
            <div className="blob blob-lilac bottom-[-50px] right-[-50px] h-[180px] w-[180px] opacity-50" />
            <Megaphone size={26} className="text-[#4f46a5]" />
            <h2 className="page-heading-title mt-5 text-3xl">Tu veux toucher une audience engagée ?</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
              Ta campagne diffusée là où les pubs classiques n&apos;entrent pas : sur un site communautaire, dans
              un salon Discord actif, l&apos;écran d&apos;un launcher ou le chat d&apos;un serveur. Ciblage par
              plateforme, catégorie et pays — budget maîtrisé au CPM.
            </p>
            <Link href="/annonceurs" className="btn btn-primary mt-8">
              Lancer une campagne <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="shell py-24">
          <div className="max-w-xl">
            <span className="eyebrow">Comment ça marche</span>
            <h2 className="page-heading-title mt-5">
              En ligne en <span className="highlight-mint">3 étapes</span>, pas en 3 semaines
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.num} className="card card-hover p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-deep font-display text-lg font-bold text-mint">
                  {s.num}
                </div>
                <div className="section-title mt-5">{s.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Formats */}
        <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)] py-24">
          <div className="shell">
            <div className="max-w-xl">
              <span className="eyebrow">Formats</span>
              <h2 className="page-heading-title mt-5">Un format pour chaque plateforme</h2>
              <p className="mt-4 text-muted">
                Chaque campagne peut combiner plusieurs formats et s&apos;adapte automatiquement au type de
                placement sur lequel elle est diffusée.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {formats.map((f) => (
                <div key={f.title} className="card card-hover p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-control bg-mint-soft">
                    <f.icon size={18} className="text-deep" />
                  </div>
                  <div className="section-title">{f.title}</div>
                  <p className="mt-2 text-sm text-muted">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Boost */}
        <section className="shell grid items-center gap-12 py-24 lg:grid-cols-2">
          <div>
            <span className="eyebrow">
              <TrendingUp size={13} /> Boost de rémunération
            </span>
            <h2 className="page-heading-title mt-5">
              Plus tu performes, <span className="highlight-mint">plus tu gagnes</span>
            </h2>
            <p className="mt-4 text-muted">
              Ton taux de base est multiplié automatiquement selon la qualité de ton audience : taux de clic,
              régularité, volume d&apos;impressions, ancienneté et parrainages actifs.
            </p>
            <ul className="mt-7 space-y-3.5 text-sm">
              {[
                'Bonus de performance basé sur ton CTR par rapport à la moyenne du réseau',
                'Paliers de volume : Bronze → Argent → Or → Platine → Diamant',
                'Bonus de régularité pour les placements actifs sans interruption',
                'Bonus de parrainage : chaque éditeur actif que tu invites augmente ton boost',
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-mint-strong" />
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
            <div className="mt-7 space-y-5">
              {[
                { label: 'Performance (CTR)', value: 78 },
                { label: 'Régularité', value: 92 },
                { label: 'Volume (palier Or)', value: 64 },
                { label: 'Parrainage', value: 40 },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1.5 flex justify-between text-xs text-muted">
                    <span>{row.label}</span>
                    <span className="font-semibold text-[var(--text)]">{row.value}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--card-hover)]">
                    <div className="h-full rounded-full bg-mint-strong" style={{ width: `${row.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Confiance */}
        <section className="shell grid gap-4 pb-24 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Sécurité by design', desc: 'Clés API hashées, secrets chiffrés AES-256, modération humaine de chaque campagne avant diffusion.' },
            { icon: Users, title: "Programme d'affiliation", desc: "Invite d'autres créateurs et annonceurs, touche une commission sur leur activité — sans rien leur retirer." },
            { icon: Sparkles, title: 'Formats natifs, non intrusifs', desc: 'Des emplacements qui adoptent les codes de chaque plateforme — site, app, serveur ou communauté. Pas de pop-up moche.' },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-mint-soft">
                <f.icon size={18} className="text-deep" />
              </div>
              <div className="section-title mt-4">{f.title}</div>
              <p className="mt-2 text-sm text-muted">{f.desc}</p>
            </div>
          ))}
        </section>

        {/* CTA final */}
        <section className="shell pb-8">
          <div className="block-deep relative overflow-hidden px-8 py-16 text-center sm:px-12">
            <div className="blob blob-mint blob-float left-[-70px] top-[-70px] h-[200px] w-[200px] opacity-25" />
            <div className="blob blob-lilac blob-float-slow bottom-[-60px] right-[-40px] h-[170px] w-[170px] opacity-30" />
            <h2 className="page-heading-title relative text-white">
              Ta communauté tourne déjà.<br />
              <span className="highlight-mint">Fais-la payer.</span>
            </h2>
            <p className="text-muted relative mx-auto mt-5 max-w-lg">
              Crée ton compte gratuitement, branche ton premier placement ou lance ta première campagne
              aujourd&apos;hui.
            </p>
            <div className="relative mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/inscription" className="btn btn-mint h-13 px-7 py-3.5 text-[15px]">
                Créer un compte gratuitement <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
