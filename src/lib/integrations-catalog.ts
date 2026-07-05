import type { PlacementType } from '@prisma/client'

/**
 * Catalogue des intégrations Adnow — chaque entrée décrit une plateforme
 * supportée, ses formats, son mode d'installation et le code/plugin à brancher.
 * Alimente les pages publiques /plateformes et /plateformes/[slug].
 */

export type IntegrationStatus = 'available' | 'beta' | 'soon'

export interface IntegrationStep {
  title: string
  detail: string
  code?: string
}

export interface Integration {
  slug: string
  name: string
  tagline: string
  /** Type de placement Adnow créé pour cette intégration. */
  placementType: PlacementType
  icon: string // lucide icon name
  status: IntegrationStatus
  featured?: boolean
  category: 'Jeux' | 'Launchers' | 'Communautés' | 'Web' | 'Applications' | 'Moteurs de jeu'
  formats: string[]
  intro: string
  steps: IntegrationStep[]
  /** Archive téléchargeable (plugin/bot/script) servie par le site. */
  downloadUrl?: string
  downloadLabel?: string
}

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow.online'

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
    formats: ['Interstitiel de démarrage', 'Bannière', 'Vidéo'],
    intro:
      "L'intégration officielle Adnow × LaunchAura. Diffuse une publicité plein écran pendant l'écran de démarrage de ton launcher — quelques secondes avant que le jeu ne se prépare — et sois rémunéré à chaque lancement. Aucune ligne de code : tout se configure depuis LaunchAura.",
    steps: [
      {
        title: 'Crée un placement Launcher',
        detail: 'Dans Adnow, crée un placement de type « Launcher de jeu ». Tu obtiens une clé API dédiée.',
      },
      {
        title: 'Connecte Adnow à LaunchAura',
        detail:
          'Dans LaunchAura → Dashboard → Monétisation, colle ta clé API Adnow et active la publicité de démarrage pour le launcher choisi.',
      },
      {
        title: 'Choisis la durée d’affichage',
        detail:
          'Règle le nombre de secondes (3 à 15) pendant lesquelles la publicité s’affiche avant que le launcher démarre. Le joueur voit un compte à rebours « Démarrage dans X s ».',
      },
      {
        title: 'Encaisse automatiquement',
        detail:
          'Chaque lancement légitime génère une impression validée (token signé anti-fraude) et crédite ton portefeuille Adnow. Les stats détaillées sont sur Adnow, un résumé rapide sur LaunchAura.',
      },
    ],
  },
  {
    slug: 'minecraft',
    name: 'Minecraft (Java)',
    tagline: 'Plugin Spigot / Paper / Fabric',
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    featured: true,
    category: 'Jeux',
    formats: ['Message chat', 'Panneau in-game', 'Offre récompensée'],
    intro:
      "Le plugin Adnow pour Minecraft diffuse des messages sponsorisés cliquables dans le chat de ton serveur à intervalle configurable, avec rotation entre campagnes et report d'impressions par lot. Compatible Spigot, Paper et Purpur 1.13+.",
    downloadUrl: '/integrations/adnow-minecraft.zip',
    downloadLabel: 'Télécharger le plugin (sources Maven)',
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie « Minecraft ». Récupère ta clé API.' },
      {
        title: 'Récupère Adnow.jar',
        detail:
          'Télécharge les sources ci-contre puis lance `mvn package` (le JAR sort dans target/Adnow.jar) — ou récupère le JAR compilé automatiquement par GitHub Actions sur le dépôt Adnow.',
      },
      {
        title: 'Installe et configure',
        detail: 'Dépose Adnow.jar dans /plugins, démarre une fois, puis renseigne ta clé.',
        code: `# plugins/Adnow/config.yml
api-url: ${baseUrl}/api/v1
api-key: <TA_CLE_API>
poll-interval-seconds: 60
chat-frequency-seconds: 600`,
      },
      {
        title: 'Vérifie l’activation',
        detail: 'Le placement passe au vert dès le premier ping. Rejoins des campagnes depuis la marketplace (ou active l’auto-fill).',
      },
    ],
  },
  {
    slug: 'fivem',
    name: 'FiveM / GTA RP',
    tagline: 'Resource Lua serveur',
    placementType: 'GAME_SERVER',
    icon: 'Car',
    status: 'available',
    featured: true,
    category: 'Jeux',
    formats: ['Message chat', 'Panneau routier 3D', 'Bannière NUI'],
    intro:
      "La resource Adnow pour FiveM diffuse des messages sponsorisés dans le chat de ta ville à intervalle configurable, avec rotation entre campagnes et impressions par joueur connecté. 100 % server-side, aucune dépendance.",
    downloadUrl: '/integrations/adnow-fivem.zip',
    downloadLabel: 'Télécharger la resource',
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie « FiveM / GTA RP ».' },
      {
        title: 'Ajoute la resource',
        detail: 'Décompresse l’archive dans resources/adnow, renseigne ta clé, puis ensure-la.',
        code: `# server.cfg
ensure adnow

# resources/adnow/config.lua
Config.ApiUrl = "${baseUrl}/api/v1"
Config.ApiKey = "<TA_CLE_API>"`,
      },
      { title: 'Redémarre le serveur', detail: 'Le placement s’active au premier heartbeat.' },
    ],
  },
  {
    slug: 'discord',
    name: 'Discord',
    tagline: 'Bot officiel Adnow',
    placementType: 'DISCORD',
    icon: 'MessageSquare',
    status: 'available',
    featured: true,
    category: 'Communautés',
    formats: ['Message texte', 'Embed', 'Bannière'],
    intro:
      "Le bot Adnow (open-source, Node.js) poste des embeds sponsorisés — image, bouton cliquable — dans le salon de ton choix à la fréquence que tu décides, et reporte les impressions à Adnow. Tu l'héberges où tu veux : VPS, Railway, machine du serveur de jeu.",
    downloadUrl: '/integrations/adnow-discord-bot.zip',
    downloadLabel: 'Télécharger le bot (Node.js)',
    steps: [
      { title: 'Crée un placement Discord', detail: 'Récupère ta clé API de placement.' },
      {
        title: 'Crée ton application bot',
        detail:
          'Sur discord.com/developers, crée une application + bot (aucun intent privilégié requis) et invite-le sur ton serveur avec la permission « Envoyer des messages ».',
      },
      {
        title: 'Configure et lance',
        detail: 'Télécharge le bot ci-contre, remplis le .env, puis démarre-le.',
        code: `cp .env.example .env   # DISCORD_TOKEN, ADNOW_API_KEY, CHANNEL_ID
npm install
npm start`,
      },
      { title: 'C’est en ligne', detail: 'Un embed sponsorisé est posté à la fréquence choisie (6 h par défaut) — le placement passe au vert au premier démarrage.' },
    ],
  },
  {
    slug: 'site-web',
    name: 'Site web (SDK JS)',
    tagline: 'Snippet de 3 Ko',
    placementType: 'WEBSITE',
    icon: 'Globe2',
    status: 'available',
    category: 'Web',
    formats: ['Native in-feed', 'Bannière', 'Interstitiel', 'Vidéo'],
    intro:
      "Le SDK JavaScript Adnow s’intègre sur n’importe quel site — blog, wiki, forum, site communautaire. Un seul snippet, des emplacements natifs qui adoptent le style de ton site.",
    steps: [
      { title: 'Crée un placement Site web', detail: 'Récupère ta clé publique de placement.' },
      {
        title: 'Ajoute le snippet',
        detail: 'Colle ce code avant </body>, puis place un conteneur là où tu veux l’annonce.',
        code: `<script src="${baseUrl}/sdk/adnow.js" data-key="<TA_CLE_API>" async></script>
<div class="adnow-slot" data-format="native"></div>`,
      },
      { title: 'Personnalise le rendu', detail: 'Ajuste couleurs et coins via les attributs data-* ou l’API JS.' },
    ],
  },
  {
    slug: 'wordpress',
    name: 'WordPress',
    tagline: 'Extension officielle',
    placementType: 'WEBSITE',
    icon: 'LayoutTemplate',
    status: 'available',
    category: 'Web',
    formats: ['Native in-feed', 'Bannière', 'Widget'],
    intro:
      "L’extension WordPress Adnow ajoute des emplacements publicitaires par shortcode et widget, sans toucher au code. Elle charge le SDK officiel : impressions, capping et anti-fraude gérés côté Adnow. WordPress 5.8+, PHP 8.0+.",
    downloadUrl: '/integrations/adnow-wordpress.zip',
    downloadLabel: 'Télécharger l’extension',
    steps: [
      { title: 'Installe l’extension', detail: 'Télécharge le zip ci-contre puis Extensions → Ajouter → Téléverser, et active-la.' },
      { title: 'Colle ta clé', detail: 'Réglages → Adnow → renseigne ta clé API de placement Site web.' },
      {
        title: 'Place les annonces',
        detail: 'Shortcode dans tes articles/pages, ou widget « Annonce Adnow » dans une sidebar.',
        code: `[adnow]                    → format natif
[adnow format="banner"]    → bannière image`,
      },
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
    formats: ['Bannière', 'Interstitiel', 'Vidéo récompensée'],
    intro:
      "Intègre Adnow dans ton app mobile ou desktop via notre API REST documentée. Récupère les campagnes, affiche-les au format natif, et reporte impressions et clics.",
    steps: [
      { title: 'Crée un placement Application', detail: 'Récupère ta clé API.' },
      {
        title: 'Récupère une campagne',
        detail: 'Appelle l’endpoint campaigns avec ta clé en Bearer.',
        code: `GET ${baseUrl}/api/v1/campaigns
Authorization: Bearer <TA_CLE_API>`,
      },
      {
        title: 'Reporte les impressions',
        detail: 'Envoie les impressions par lot (jusqu’à 500).',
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
    formats: ['Interstitiel', 'Vidéo récompensée', 'Bannière'],
    intro:
      "Le client Unity Adnow (un seul fichier C#, UnityWebRequest, aucune dépendance) récupère les campagnes et reporte les impressions — tu gardes la main totale sur le rendu dans ton UI. Unity 2019.4+.",
    downloadUrl: '/integrations/adnow-unity.zip',
    downloadLabel: 'Télécharger le client C#',
    steps: [
      { title: 'Crée un placement Application', detail: 'Récupère ta clé API adn_live_….' },
      { title: 'Importe le script', detail: 'Copie AdnowClient.cs dans Assets/Adnow/ et ajoute le composant à un GameObject persistant avec ta clé.' },
      {
        title: 'Affiche et reporte',
        detail: 'Récupère une pub, affiche-la dans ton UI, reporte l’impression.',
        code: `AdnowClient.Instance.FetchAd(ad => {
    if (ad == null) return;
    headlineText.text = ad.headline;
    ctaButton.onClick.AddListener(() => Application.OpenURL(ad.trackedUrl));
    AdnowClient.Instance.ReportImpression(ad.campaignId);
});`,
      },
    ],
  },
  {
    slug: 'rust',
    name: 'Rust (Oxide/uMod)',
    tagline: 'Plugin serveur C#',
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    category: 'Jeux',
    formats: ['Message chat'],
    intro:
      "Le plugin Adnow pour Rust (Oxide/uMod) diffuse des messages sponsorisés dans le chat de ton serveur à intervalle configurable, avec rotation entre campagnes et impressions par joueur connecté.",
    downloadUrl: '/integrations/adnow-rust.zip',
    downloadLabel: 'Télécharger le plugin',
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie Rust. Récupère ta clé adn_live_….' },
      { title: 'Installe le plugin', detail: 'Dépose Adnow.cs dans oxide/plugins/, puis renseigne ta clé dans oxide/config/Adnow.json.' },
      { title: 'Recharge', detail: 'oxide.reload Adnow — le placement s’active au premier ping.' },
    ],
  },
  {
    slug: 'garrys-mod',
    name: "Garry's Mod",
    tagline: 'Addon Lua serveur',
    placementType: 'GAME_SERVER',
    icon: 'Gamepad2',
    status: 'available',
    category: 'Jeux',
    formats: ['Message chat'],
    intro:
      "L’addon Adnow pour Garry's Mod (server-side, sans dépendance) affiche des messages sponsorisés dans le chat et reporte une impression par joueur connecté.",
    downloadUrl: '/integrations/adnow-garrys-mod.zip',
    downloadLabel: 'Télécharger l’addon',
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie Garry’s Mod.' },
      { title: 'Installe l’addon', detail: 'Copie le dossier dans garrysmod/addons/adnow/ et renseigne ta clé dans lua/autorun/server/adnow.lua.' },
      { title: 'Redémarre', detail: 'Le placement s’active au premier ping.' },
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
    formats: ['Panneau in-game', 'Bannière'],
    intro:
      "Le ModuleScript Adnow pour Roblox (HttpService) récupère les campagnes côté serveur ; tu affiches la pub dans ton UI (SurfaceGui, billboard) et reportes l’impression. Respecte les règles de contenu Roblox.",
    downloadUrl: '/integrations/adnow-roblox.zip',
    downloadLabel: 'Télécharger le ModuleScript',
    steps: [
      { title: 'Active les requêtes HTTP', detail: 'Game Settings → Security → Allow HTTP Requests.' },
      { title: 'Crée un placement Application', detail: 'Récupère ta clé adn_live_….' },
      {
        title: 'Intègre',
        detail: 'Place AdnowService dans ServerScriptService puis :',
        code: `local Adnow = require(game.ServerScriptService.AdnowService)
Adnow.Start("adn_live_TA_CLE")
local ad = Adnow.GetAd()
if ad then Adnow.ReportImpression(ad.campaignId, player) end`,
      },
    ],
  },
  {
    slug: 'telegram',
    name: 'Telegram',
    tagline: 'Bot de canal',
    placementType: 'OTHER',
    icon: 'MessageSquare',
    status: 'available',
    category: 'Communautés',
    formats: ['Message', 'Bouton'],
    intro:
      "Le bot Telegram Adnow (Node, sans dépendance) poste des messages sponsorisés avec bouton dans ton canal ou groupe à intervalle régulier, et reporte les impressions.",
    downloadUrl: '/integrations/adnow-telegram-bot.zip',
    downloadLabel: 'Télécharger le bot',
    steps: [
      { title: 'Crée un placement Autre', detail: 'Catégorie Telegram.' },
      { title: 'Crée ton bot', detail: 'Via @BotFather, ajoute-le comme admin de ton canal.' },
      { title: 'Configure et lance', detail: 'cp .env.example .env (token, chat id, clé) puis npm start.' },
    ],
  },
  {
    slug: 'unreal',
    name: 'Unreal Engine',
    tagline: 'Plugin C++ / Blueprint',
    placementType: 'APP',
    icon: 'Boxes',
    status: 'soon',
    category: 'Moteurs de jeu',
    formats: ['Interstitiel', 'Vidéo récompensée'],
    intro:
      "Le plugin Unreal Engine Adnow (bientôt disponible) exposera des nœuds Blueprint pour afficher des publicités sans écrire de C++.",
    steps: [
      { title: 'Bientôt disponible', detail: 'Inscris-toi à la bêta depuis ton tableau de bord pour être prévenu.' },
    ],
  },
  {
    slug: 'twitch',
    name: 'Twitch / OBS',
    tagline: 'Overlay navigateur clé en main',
    placementType: 'OTHER',
    icon: 'Radio',
    status: 'available',
    category: 'Communautés',
    formats: ['Overlay stream (bandeau bas)'],
    intro:
      "Un bandeau sponsorisé discret apparaît en bas de ton stream quelques secondes à intervalle régulier, puis disparaît. Aucun logiciel à installer : une simple source navigateur OBS pointant vers ton URL d'overlay Adnow, fond transparent, rotation automatique des campagnes.",
    steps: [
      { title: 'Crée un placement', detail: 'Type « Autre », catégorie Twitch. Récupère ta clé adn_live_….' },
      {
        title: 'Ajoute la source navigateur OBS',
        detail:
          'Sources → + → Navigateur. Largeur/hauteur = ta scène (ex. 1920×1080). Colle ton URL d’overlay :',
        code: `${baseUrl}/overlay?key=<TA_CLE_API>

# Options : &seconds=20 (durée d'affichage) &every=600 (intervalle)`,
      },
      {
        title: 'C’est en place',
        detail:
          'Le bandeau glisse en bas de l’écran ~20 s toutes les 10 min (réglable). Le placement passe au vert dès le chargement de l’overlay, et chaque affichage crédite une impression.',
      },
    ],
  },
  {
    slug: 'teamspeak',
    name: 'TeamSpeak',
    tagline: 'Plugin serveur',
    placementType: 'GAME_SERVER',
    icon: 'Headphones',
    status: 'beta',
    category: 'Communautés',
    formats: ['Message', 'Description de salon sponsorisée'],
    intro:
      "Un script Node.js léger connecté au ServerQuery de ton TeamSpeak 3 : message sponsorisé (lien cliquable BBCode) envoyé à tout le serveur à intervalle régulier, une impression par client connecté.",
    downloadUrl: '/integrations/adnow-teamspeak.zip',
    downloadLabel: 'Télécharger le script (Node.js)',
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie TeamSpeak. Récupère ta clé adn_live_….' },
      {
        title: 'Configure et lance',
        detail: 'Télécharge le script ci-contre, remplis le .env (accès ServerQuery + clé Adnow), puis :',
        code: `cp .env.example .env
npm install
npm start`,
      },
    ],
  },
  {
    slug: 'api-generique',
    name: 'API générique',
    tagline: 'Tout le reste',
    placementType: 'OTHER',
    icon: 'Code2',
    status: 'available',
    category: 'Applications',
    formats: ['Tous formats via API'],
    intro:
      "Notre API REST + webhooks signés HMAC couvre n’importe quelle plateforme : TV connectée, kiosque, bot custom, jeu maison… Si ça affiche des pixels, Adnow peut le monétiser.",
    steps: [
      { title: 'Crée un placement Autre', detail: 'Récupère ta clé API.' },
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
