import type { PlacementType } from '@prisma/client'
import { BASE_URL, BRAND_NAME } from '@/lib/brand'

/**
 * Catalogue des intégrations WeeAds — chaque entrée décrit une plateforme
 * supportée, sa méthode d'installation, sa difficulté réelle et les étapes.
 * Alimente les pages publiques /plateformes et /plateformes/[slug].
 *
 * Philosophie : le plus simple possible. On privilégie le « clé en main »
 * (WeeAds héberge tout, l'éditeur clique et colle une clé) et on n'expose du
 * code que lorsque c'est réellement inévitable (moteurs de jeu, API custom).
 */

export type IntegrationStatus = 'available' | 'beta' | 'soon'

/**
 * Méthode d'installation, du plus simple au plus technique :
 * - turnkey : 100 % hébergé par WeeAds, un clic + une clé (aucun hébergement, aucun code)
 * - snippet : coller un petit bout de code fourni (site web)
 * - plugin  : déposer un fichier prêt à l'emploi (serveurs de jeu)
 * - api     : intégration développeur via l'API REST (apps, moteurs de jeu)
 */
export type InstallMethod = 'turnkey' | 'snippet' | 'plugin' | 'api'
export type Difficulty = 'facile' | 'moyen' | 'avancé'

export interface IntegrationStep {
  title: string
  detail: string
  code?: string
}

export interface Integration {
  slug: string
  name: string
  tagline: string
  /** Type de placement WeeAds créé pour cette intégration. */
  placementType: PlacementType
  icon: string // lucide icon name
  status: IntegrationStatus
  featured?: boolean
  category: 'Jeux' | 'Launchers' | 'Communautés' | 'Web' | 'Applications' | 'Moteurs de jeu'
  install: InstallMethod
  difficulty: Difficulty
  /** Temps d'installation réaliste, ex. « 2 min ». */
  minutes: string
  /** Ce dont l'éditeur a besoin avant de commencer (pré-requis concrets). */
  needs: string[]
  formats: string[]
  intro: string
  steps: IntegrationStep[]
  /** Bouton d'action principal « clé en main » (ex. inviter le bot). */
  actionLabel?: string
  actionUrl?: string
  /** Archive téléchargeable (plugin/script) servie par le site. */
  downloadUrl?: string
  downloadLabel?: string
}

const baseUrl = BASE_URL

/** URL d'invitation du bot Discord officiel WeeAds (1 clic). */
function discordInviteUrl(): string {
  const clientId = process.env.NEXT_PUBLIC_DISCORD_BOT_CLIENT_ID || ''
  // permissions=18432 → Envoyer des messages + Intégrer des liens (embeds).
  return clientId
    ? `https://discord.com/oauth2/authorize?client_id=${clientId}&scope=bot%20applications.commands&permissions=18432`
    : '/dashboard/placements/nouveau?type=discord'
}

/** Deep-link Telegram vers le bot officiel WeeAds. */
function telegramBotUrl(): string {
  const handle = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || ''
  return handle ? `https://t.me/${handle}?startchannel` : '/dashboard/placements/nouveau?type=telegram'
}

export const INTEGRATIONS: Integration[] = [
  {
    slug: 'launchaura',
    name: 'LaunchAura',
    tagline: 'Monétise ton launcher au démarrage',
    placementType: 'LAUNCHER',
    icon: 'Rocket',
    status: 'available',
    featured: true,
    category: 'Launchers',
    install: 'turnkey',
    difficulty: 'facile',
    minutes: '2 min',
    needs: ['Un launcher LaunchAura', `Ta clé API ${BRAND_NAME} (générée en 1 clic)`],
    formats: ['Interstitiel de démarrage', 'Bannière', 'Vidéo'],
    intro:
      `L'intégration officielle ${BRAND_NAME} × LaunchAura. Une publicité plein écran s'affiche pendant l'écran de démarrage de ton launcher, et tu es rémunéré à chaque lancement. Aucun code, aucun hébergement : tout se configure en cochant une case dans LaunchAura.`,
    steps: [
      {
        title: 'Crée ton placement Launcher',
        detail: `Dans ${BRAND_NAME} → Placements → Nouveau, choisis « Launcher ». Ta clé API s'affiche immédiatement.`,
      },
      {
        title: 'Colle la clé dans LaunchAura',
        detail:
          'LaunchAura → Dashboard → Monétisation : colle ta clé, active la pub de démarrage, choisis la durée (3–15 s). Terminé.',
      },
      {
        title: 'Encaisse automatiquement',
        detail:
          `Chaque lancement légitime crédite ton portefeuille ${BRAND_NAME} (impression validée par jeton signé anti-fraude). Stats en temps réel dans ton dashboard.`,
      },
    ],
  },
  {
    slug: 'discord',
    name: 'Discord',
    tagline: 'Bot officiel hébergé — 1 clic',
    placementType: 'DISCORD',
    icon: 'MessageSquare',
    status: 'available',
    featured: true,
    category: 'Communautés',
    install: 'turnkey',
    difficulty: 'facile',
    minutes: '1 min',
    needs: ['Être admin de ton serveur Discord'],
    formats: ['Message texte', 'Embed', 'Bouton cliquable'],
    intro:
      `Zéro hébergement, zéro code, zéro token à créer. Le bot ${BRAND_NAME} est déjà en ligne et hébergé par nous : tu l'invites en un clic, tu choisis le salon, et des annonces sponsorisées y sont postées automatiquement à la fréquence que tu règles. On gère tout le reste.`,
    actionLabel: `Ajouter ${BRAND_NAME} à Discord`,
    actionUrl: discordInviteUrl(),
    steps: [
      {
        title: `Invite le bot ${BRAND_NAME}`,
        detail:
          'Clique sur le bouton ci-dessus et autorise le bot sur ton serveur. Aucune application à créer, aucun token à copier.',
      },
      {
        title: 'Choisis le salon',
        detail:
          `De retour dans ${BRAND_NAME} → Placements → Discord, sélectionne le salon où diffuser et la fréquence (toutes les 6 h par défaut).`,
      },
      {
        title: "C'est en ligne",
        detail:
          'Le bot poste une annonce sponsorisée toute seule et crédite ton portefeuille à chaque affichage. Rien à maintenir.',
      },
    ],
  },
  {
    slug: 'telegram',
    name: 'Telegram',
    tagline: 'Bot officiel hébergé — 1 clic',
    placementType: 'OTHER',
    icon: 'Send',
    status: 'available',
    featured: true,
    category: 'Communautés',
    install: 'turnkey',
    difficulty: 'facile',
    minutes: '1 min',
    needs: ['Être admin de ton canal ou groupe Telegram'],
    formats: ['Message', 'Bouton'],
    intro:
      `Comme pour Discord : le bot Telegram ${BRAND_NAME} est déjà hébergé. Tu l'ajoutes comme admin de ton canal, tu confirmes dans ton dashboard, et les messages sponsorisés partent automatiquement. Aucun serveur à faire tourner.`,
    actionLabel: `Ajouter ${BRAND_NAME} à Telegram`,
    actionUrl: telegramBotUrl(),
    steps: [
      {
        title: `Ajoute @${BRAND_NAME}Bot à ton canal`,
        detail: 'Clique sur le bouton, ajoute le bot comme administrateur de ton canal ou groupe.',
      },
      {
        title: 'Confirme dans ton dashboard',
        detail: `${BRAND_NAME} → Placements → Telegram : valide ton canal et règle la fréquence.`,
      },
      { title: "C'est parti", detail: 'Les messages sponsorisés sont postés automatiquement. Rien à héberger.' },
    ],
  },
  {
    slug: 'site-web',
    name: 'Site web',
    tagline: 'Un seul bout de code à coller',
    placementType: 'WEBSITE',
    icon: 'Globe2',
    status: 'available',
    featured: true,
    category: 'Web',
    install: 'snippet',
    difficulty: 'facile',
    minutes: '3 min',
    needs: ['Pouvoir éditer le HTML de ton site', `Ta clé API ${BRAND_NAME}`],
    formats: ['Native in-feed', 'Bannière', 'Interstitiel', 'Vidéo'],
    intro:
      `Le SDK JavaScript ${BRAND_NAME} (3 Ko) s'intègre sur n'importe quel site — blog, wiki, forum. Un seul snippet à coller, des emplacements natifs qui adoptent automatiquement le style de ton site. Impressions, capping et anti-fraude gérés par nous.`,
    steps: [
      { title: 'Crée ton placement Site web', detail: "Récupère ta clé (elle s'affiche en 1 clic)." },
      {
        title: 'Colle le snippet',
        detail: "Colle ce code avant </body>, puis place un conteneur là où tu veux l'annonce. C'est tout.",
        code: `<script src="${baseUrl}/sdk/weeads.js" data-key="<TA_CLE_API>" async></script>
<div class="weeads-slot" data-format="native"></div>`,
      },
    ],
  },
  {
    slug: 'wordpress',
    name: 'WordPress',
    tagline: 'Extension — clé à coller',
    placementType: 'WEBSITE',
    icon: 'LayoutTemplate',
    status: 'available',
    category: 'Web',
    install: 'turnkey',
    difficulty: 'facile',
    minutes: '3 min',
    needs: ['Accès admin à ton WordPress', `Ta clé API ${BRAND_NAME}`],
    formats: ['Native in-feed', 'Bannière', 'Widget'],
    intro:
      `L'extension WordPress ${BRAND_NAME} ajoute des emplacements publicitaires par shortcode et widget, sans toucher au code. Installe, colle ta clé, place les annonces. Le SDK et l'anti-fraude sont gérés côté ${BRAND_NAME}.`,
    downloadUrl: '/integrations/weeads-wordpress.zip',
    downloadLabel: "Télécharger l'extension",
    steps: [
      { title: "Installe l'extension", detail: 'Extensions → Ajouter → Téléverser le zip → Activer.' },
      { title: 'Colle ta clé', detail: `Réglages → ${BRAND_NAME} → colle ta clé de placement Site web.` },
      {
        title: 'Place les annonces',
        detail: 'Un shortcode dans tes articles, ou le widget dans une sidebar.',
        code: `[weeads]                    → format natif
[weeads format="banner"]    → bannière image`,
      },
    ],
  },
  {
    slug: 'twitch',
    name: 'Twitch / OBS',
    tagline: 'Overlay — une URL à coller',
    placementType: 'OTHER',
    icon: 'Radio',
    status: 'available',
    featured: true,
    category: 'Communautés',
    install: 'turnkey',
    difficulty: 'facile',
    minutes: '2 min',
    needs: ['OBS (ou tout logiciel avec source navigateur)'],
    formats: ['Overlay stream (bandeau bas)'],
    intro:
      `Un bandeau sponsorisé discret apparaît en bas de ton stream à intervalle régulier, puis disparaît. Aucun logiciel à installer : une simple source navigateur OBS pointant vers ton URL d'overlay ${BRAND_NAME}, fond transparent, rotation automatique.`,
    steps: [
      { title: 'Crée ton placement', detail: "Type « Autre », catégorie Twitch. Ta clé s'affiche." },
      {
        title: 'Ajoute une source navigateur OBS',
        detail: 'Sources → + → Navigateur. Dimensions = ta scène (ex. 1920×1080). Colle ton URL :',
        code: `${baseUrl}/overlay?key=<TA_CLE_API>

# Options : &seconds=20 (durée) &every=600 (intervalle en s)`,
      },
      { title: "C'est en place", detail: 'Le bandeau apparaît automatiquement. Chaque affichage crédite une impression.' },
    ],
  },
  {
    slug: 'minecraft',
    name: 'Minecraft (Java)',
    tagline: "Plugin prêt à l'emploi",
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    featured: true,
    category: 'Jeux',
    install: 'plugin',
    difficulty: 'facile',
    minutes: '4 min',
    needs: ['Accès aux fichiers de ton serveur (dossier /plugins)', `Ta clé API ${BRAND_NAME}`],
    formats: ['Message chat', 'Panneau in-game', 'Offre récompensée'],
    intro:
      `Le plugin ${BRAND_NAME} pour Minecraft poste des messages sponsorisés cliquables dans le chat à intervalle réglable. Tu télécharges un fichier prêt à l'emploi (aucune compilation) : tu le déposes, tu colles ta clé, c'est fini. Compatible Spigot, Paper et Purpur 1.13+.`,
    downloadUrl: '/integrations/weeads-minecraft.zip',
    downloadLabel: "Télécharger WeeAds.jar (prêt à l'emploi)",
    steps: [
      { title: 'Crée ton placement Serveur de jeu', detail: 'Catégorie « Minecraft ». Récupère ta clé.' },
      {
        title: 'Dépose le plugin',
        detail: 'Glisse WeeAds.jar dans le dossier /plugins de ton serveur, puis redémarre une fois.',
      },
      {
        title: 'Colle ta clé',
        detail: 'Ouvre le fichier de config généré et colle ta clé. Redémarre : le placement passe au vert.',
        code: `# plugins/WeeAds/config.yml
api-url: ${baseUrl}/api/v1
api-key: <TA_CLE_API>
chat-frequency-seconds: 600`,
      },
    ],
  },
  {
    slug: 'fivem',
    name: 'FiveM / GTA RP',
    tagline: "Resource prête à l'emploi",
    placementType: 'GAME_SERVER',
    icon: 'Car',
    status: 'available',
    featured: true,
    category: 'Jeux',
    install: 'plugin',
    difficulty: 'facile',
    minutes: '4 min',
    needs: ['Accès aux fichiers de ta ville (dossier resources)', `Ta clé API ${BRAND_NAME}`],
    formats: ['Message chat', 'Panneau routier 3D', 'Bannière NUI'],
    intro:
      `La resource ${BRAND_NAME} pour FiveM diffuse des messages sponsorisés dans le chat de ta ville. 100 % server-side, aucune dépendance, aucune compilation : tu décompresses, tu colles ta clé, tu ensure.`,
    downloadUrl: '/integrations/weeads-fivem.zip',
    downloadLabel: 'Télécharger la resource',
    steps: [
      { title: 'Crée ton placement Serveur de jeu', detail: 'Catégorie « FiveM / GTA RP ».' },
      {
        title: 'Ajoute la resource',
        detail: 'Décompresse dans resources/weeads, colle ta clé, puis ensure.',
        code: `# server.cfg
ensure weeads

# resources/weeads/config.lua
Config.ApiUrl = "${baseUrl}/api/v1"
Config.ApiKey = "<TA_CLE_API>"`,
      },
      { title: 'Redémarre', detail: "Le placement s'active au premier heartbeat." },
    ],
  },
  {
    slug: 'rust',
    name: 'Rust (Oxide/uMod)',
    tagline: "Plugin prêt à l'emploi",
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    category: 'Jeux',
    install: 'plugin',
    difficulty: 'facile',
    minutes: '3 min',
    needs: ['Accès au dossier oxide/plugins', `Ta clé API ${BRAND_NAME}`],
    formats: ['Message chat'],
    intro:
      `Le plugin ${BRAND_NAME} pour Rust (Oxide/uMod) diffuse des messages sponsorisés dans le chat, avec rotation entre campagnes. Prêt à l'emploi : dépose, colle ta clé, recharge.`,
    downloadUrl: '/integrations/weeads-rust.zip',
    downloadLabel: 'Télécharger le plugin',
    steps: [
      { title: 'Crée ton placement Serveur de jeu', detail: 'Catégorie Rust.' },
      { title: 'Dépose le plugin', detail: 'Glisse WeeAds.cs dans oxide/plugins/, puis colle ta clé dans oxide/config/WeeAds.json.' },
      { title: 'Recharge', detail: "oxide.reload WeeAds — le placement s'active au premier ping." },
    ],
  },
  {
    slug: 'garrys-mod',
    name: "Garry's Mod",
    tagline: "Addon prêt à l'emploi",
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    category: 'Jeux',
    install: 'plugin',
    difficulty: 'facile',
    minutes: '3 min',
    needs: ['Accès au dossier garrysmod/addons', `Ta clé API ${BRAND_NAME}`],
    formats: ['Message chat'],
    intro:
      `L'addon ${BRAND_NAME} pour Garry's Mod (server-side, sans dépendance) affiche des messages sponsorisés dans le chat. Prêt à l'emploi.`,
    downloadUrl: '/integrations/weeads-garrys-mod.zip',
    downloadLabel: "Télécharger l'addon",
    steps: [
      { title: 'Crée ton placement Serveur de jeu', detail: "Catégorie Garry's Mod." },
      { title: "Dépose l'addon", detail: 'Copie le dossier dans garrysmod/addons/weeads/ et colle ta clé dans lua/autorun/server/weeads.lua.' },
      { title: 'Redémarre', detail: "Le placement s'active au premier ping." },
    ],
  },
  {
    slug: 'teamspeak',
    name: 'TeamSpeak',
    tagline: 'Connecteur hébergé',
    placementType: 'GAME_SERVER',
    icon: 'Headphones',
    status: 'beta',
    category: 'Communautés',
    install: 'turnkey',
    difficulty: 'moyen',
    minutes: '5 min',
    needs: ['Les accès ServerQuery de ton TeamSpeak 3'],
    formats: ['Message', 'Description de salon sponsorisée'],
    intro:
      `Pas de serveur à héberger : tu colles les accès ServerQuery de ton TeamSpeak dans ton dashboard ${BRAND_NAME}, et notre connecteur hébergé envoie les messages sponsorisés à ta place. On se connecte, on diffuse, on reporte les impressions.`,
    steps: [
      { title: 'Crée ton placement', detail: 'Catégorie TeamSpeak. Récupère ta clé.' },
      {
        title: 'Colle tes accès ServerQuery',
        detail:
          `Dans ${BRAND_NAME} → Placements → TeamSpeak, renseigne l'hôte, le port ServerQuery et les identifiants. On chiffre ces accès et on gère la connexion.`,
      },
      { title: "C'est diffusé", detail: 'Le connecteur hébergé poste les annonces à la fréquence choisie. Rien à maintenir.' },
    ],
  },
  {
    slug: 'application',
    name: 'App mobile / desktop',
    tagline: 'API REST + SDK',
    placementType: 'APP',
    icon: 'Smartphone',
    status: 'available',
    category: 'Applications',
    install: 'api',
    difficulty: 'avancé',
    minutes: '30 min',
    needs: ['Un développeur', `Ta clé API ${BRAND_NAME}`],
    formats: ['Bannière', 'Interstitiel', 'Vidéo récompensée'],
    intro:
      `Intègre ${BRAND_NAME} dans ton app via notre API REST documentée : récupère les campagnes, affiche-les au format natif, reporte impressions et clics. Pour les cas où tu veux garder la main totale sur le rendu.`,
    steps: [
      { title: 'Crée ton placement Application', detail: 'Récupère ta clé.' },
      {
        title: 'Récupère une campagne',
        detail: "Appelle l'endpoint campaigns avec ta clé en Bearer.",
        code: `GET ${baseUrl}/api/v1/campaigns
Authorization: Bearer <TA_CLE_API>`,
      },
      {
        title: 'Reporte les impressions',
        detail: 'Envoie les impressions par lot (jusqu\'à 500).',
        code: `POST ${baseUrl}/api/v1/impressions
Authorization: Bearer <TA_CLE_API>
{ "events": [{ "campaignId": "...", "ref": "user-123" }] }`,
      },
    ],
  },
  {
    slug: 'unity',
    name: 'Unity',
    tagline: 'Package C#',
    placementType: 'APP',
    icon: 'Boxes',
    status: 'beta',
    category: 'Moteurs de jeu',
    install: 'api',
    difficulty: 'moyen',
    minutes: '15 min',
    needs: ['Unity 2019.4+', `Ta clé API ${BRAND_NAME}`],
    formats: ['Interstitiel', 'Vidéo récompensée', 'Bannière'],
    intro:
      `Le client Unity ${BRAND_NAME} (un seul fichier C#, aucune dépendance) récupère les campagnes et reporte les impressions — tu gardes la main sur le rendu dans ton UI. Unity 2019.4+.`,
    downloadUrl: '/integrations/weeads-unity.zip',
    downloadLabel: 'Télécharger le client C#',
    steps: [
      { title: 'Crée ton placement Application', detail: 'Récupère ta clé wa_live_….' },
      { title: 'Importe le script', detail: 'Copie WeeAdsClient.cs dans Assets/WeeAds/ et ajoute le composant à un GameObject persistant avec ta clé.' },
      {
        title: 'Affiche et reporte',
        detail: "Récupère une pub, affiche-la, reporte l'impression.",
        code: `WeeAdsClient.Instance.FetchAd(ad => {
    if (ad == null) return;
    headlineText.text = ad.headline;
    ctaButton.onClick.AddListener(() => Application.OpenURL(ad.trackedUrl));
    WeeAdsClient.Instance.ReportImpression(ad.campaignId);
});`,
      },
    ],
  },
  {
    slug: 'roblox',
    name: 'Roblox',
    tagline: 'ModuleScript serveur',
    placementType: 'APP',
    icon: 'Boxes',
    status: 'beta',
    category: 'Moteurs de jeu',
    install: 'api',
    difficulty: 'moyen',
    minutes: '15 min',
    needs: ['Requêtes HTTP activées dans ton expérience', `Ta clé API ${BRAND_NAME}`],
    formats: ['Panneau in-game', 'Bannière'],
    intro:
      `Le ModuleScript ${BRAND_NAME} pour Roblox récupère les campagnes côté serveur ; tu affiches la pub dans ton UI (SurfaceGui, billboard) et reportes l'impression. Respecte les règles de contenu Roblox.`,
    downloadUrl: '/integrations/weeads-roblox.zip',
    downloadLabel: 'Télécharger le ModuleScript',
    steps: [
      { title: 'Active les requêtes HTTP', detail: 'Game Settings → Security → Allow HTTP Requests.' },
      { title: 'Crée ton placement Application', detail: 'Récupère ta clé wa_live_….' },
      {
        title: 'Intègre',
        detail: 'Place WeeAdsService dans ServerScriptService puis :',
        code: `local WeeAds = require(game.ServerScriptService.WeeAdsService)
WeeAds.Start("wa_live_TA_CLE")
local ad = WeeAds.GetAd()
if ad then WeeAds.ReportImpression(ad.campaignId, player) end`,
      },
    ],
  },
  {
    slug: 'unreal',
    name: 'Unreal Engine',
    tagline: 'Plugin Blueprint',
    placementType: 'APP',
    icon: 'Boxes',
    status: 'soon',
    category: 'Moteurs de jeu',
    install: 'api',
    difficulty: 'moyen',
    minutes: '—',
    needs: ['Unreal Engine 5+'],
    formats: ['Interstitiel', 'Vidéo récompensée'],
    intro:
      `Le plugin Unreal Engine ${BRAND_NAME} (bientôt) exposera des nœuds Blueprint pour afficher des publicités sans écrire de C++.`,
    steps: [{ title: 'Bientôt disponible', detail: 'Inscris-toi à la bêta depuis ton dashboard pour être prévenu.' }],
  },
  {
    slug: 'api-generique',
    name: 'API générique',
    tagline: 'Tout le reste',
    placementType: 'OTHER',
    icon: 'Code2',
    status: 'available',
    category: 'Applications',
    install: 'api',
    difficulty: 'avancé',
    minutes: '30 min',
    needs: ['Un développeur', `Ta clé API ${BRAND_NAME}`],
    formats: ['Tous formats via API'],
    intro:
      `Notre API REST + webhooks signés HMAC couvre n'importe quelle plateforme : TV connectée, kiosque, bot custom, jeu maison… Si ça affiche des pixels, ${BRAND_NAME} peut le monétiser.`,
    steps: [
      { title: 'Crée ton placement Autre', detail: 'Récupère ta clé API.' },
      { title: 'Lis la doc', detail: 'Toute la référence API est sur /developpeurs, avec exemples par langage.' },
    ],
  },
]

export function getIntegration(slug: string): Integration | undefined {
  return INTEGRATIONS.find((i) => i.slug === slug)
}

export const INTEGRATION_CATEGORIES = [
  'Launchers',
  'Jeux',
  'Communautés',
  'Web',
  'Applications',
  'Moteurs de jeu',
] as const

/** Libellés lisibles pour la méthode d'installation. */
export const INSTALL_LABELS: Record<InstallMethod, string> = {
  turnkey: 'Clé en main',
  snippet: 'Code à coller',
  plugin: 'Plugin à déposer',
  api: 'API développeur',
}
