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
      "Le plugin Adnow pour Minecraft diffuse des messages sponsorisés dans le chat de ton serveur à intervalle configurable, et peut afficher des panneaux publicitaires in-game. Compatible Spigot, Paper, Purpur et Fabric.",
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie « Minecraft ». Récupère ta clé API.' },
      {
        title: 'Installe le plugin',
        detail: 'Dépose Adnow.jar dans le dossier /plugins de ton serveur puis redémarre-le.',
      },
      {
        title: 'Configure la clé',
        detail: 'Ouvre plugins/Adnow/config.yml et renseigne ton URL d’API et ta clé.',
        code: `# plugins/Adnow/config.yml
api-url: ${baseUrl}/api/v1
api-key: <TA_CLE_API>
poll-interval-seconds: 60
chat-frequency-seconds: 600`,
      },
      {
        title: 'Vérifie l’activation',
        detail: 'Le placement passe au vert dès le premier ping. Rejoins des campagnes depuis la marketplace.',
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
      "La resource Adnow pour FiveM affiche des panneaux publicitaires sur les billboards de ta ville, des messages dans le chat et des bannières NUI. Idéale pour les serveurs GTA RP à forte audience.",
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie « FiveM / GTA RP ».' },
      {
        title: 'Ajoute la resource',
        detail: 'Place le dossier adnow dans resources/ puis ensure-la dans ton server.cfg.',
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
      "Invite le bot Adnow sur ton serveur Discord et choisis les salons où diffuser des embeds sponsorisés. Les membres peuvent se désabonner par rôle, et tu gardes le contrôle total sur la fréquence.",
    steps: [
      { title: 'Crée un placement Discord', detail: 'Récupère ta clé API de placement.' },
      { title: 'Invite le bot', detail: 'Autorise le bot Adnow avec les permissions « Envoyer des messages » sur les salons voulus.' },
      {
        title: 'Lie ton serveur',
        detail: 'Lance /adnow lier <clé> dans le salon d’administration.',
        code: `/adnow lier <TA_CLE_API>
/adnow salon #annonces
/adnow frequence 6h`,
      },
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
      "L’extension WordPress Adnow ajoute des blocs et widgets publicitaires sans toucher au code. Parfait pour les sites d’actualités gaming et les blogs communautaires.",
    steps: [
      { title: 'Installe l’extension', detail: 'Recherche « Adnow » dans Extensions → Ajouter, puis active-la.' },
      { title: 'Colle ta clé', detail: 'Réglages → Adnow → renseigne ta clé API de placement Site web.' },
      { title: 'Place les blocs', detail: 'Ajoute le bloc « Annonce Adnow » dans tes articles ou un widget dans la sidebar.' },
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
      "Le package Unity Adnow expose une API C# simple pour afficher des interstitiels et vidéos récompensées dans ton jeu. Idéal pour la monétisation des jeux indés.",
    steps: [
      { title: 'Importe le package', detail: 'Ajoute Adnow.unitypackage à ton projet.' },
      {
        title: 'Initialise le SDK',
        detail: 'Renseigne ta clé au démarrage.',
        code: `Adnow.Initialize("<TA_CLE_API>");
Adnow.ShowRewarded(onReward: () => GiveCoins(100));`,
      },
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
    name: 'Twitch',
    tagline: 'Overlay OBS + bot chat',
    placementType: 'OTHER',
    icon: 'Radio',
    status: 'beta',
    category: 'Communautés',
    formats: ['Overlay stream', 'Message chat'],
    intro:
      "Diffuse des sponsors pendant tes streams via un overlay navigateur OBS et des messages chat automatisés. Ciblage par catégorie de jeu et taille d’audience.",
    steps: [
      { title: 'Crée un placement', detail: 'Type « Autre », catégorie Twitch.' },
      { title: 'Ajoute l’overlay', detail: 'Ajoute une source navigateur OBS pointant vers ton URL d’overlay unique.' },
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
      "Monétise ton serveur TeamSpeak avec des messages sponsorisés et des descriptions de salons. Léger, non intrusif.",
    steps: [
      { title: 'Crée un placement Serveur de jeu', detail: 'Catégorie TeamSpeak.' },
      { title: 'Installe le plugin serveur', detail: 'Configure ta clé API dans le fichier de config.' },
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
