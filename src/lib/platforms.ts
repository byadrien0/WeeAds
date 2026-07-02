import type { PlacementType } from '@prisma/client'

export const PLATFORM_LABELS: Record<PlacementType, string> = {
  GAME_SERVER: 'Serveur de jeu',
  WEBSITE: 'Site web',
  APP: 'Application',
  DISCORD: 'Serveur Discord',
  LAUNCHER: 'Launcher de jeu',
  OTHER: 'Autre',
}

export const PLATFORM_DESCRIPTIONS: Record<PlacementType, string> = {
  GAME_SERVER: 'Minecraft, FiveM, Rust, ARK, GTA RP, Roblox, TeamSpeak… tout serveur exposant une API ou un plugin.',
  WEBSITE: 'Blog, wiki, forum, site communautaire — bannières, texte ou vidéo via notre SDK JS.',
  APP: "Application mobile ou desktop — SDK ou appels API directs.",
  DISCORD: 'Bot Discord diffusant les campagnes dans les salons de ton serveur.',
  LAUNCHER: 'Launcher LaunchAura et autres launchers — pub d’accueil au démarrage, avant le chargement.',
  OTHER: 'Toute autre intégration via notre API générique et nos webhooks.',
}

export const PLATFORM_CATEGORIES: Record<PlacementType, string[]> = {
  GAME_SERVER: ['Minecraft', 'FiveM / GTA RP', 'Rust', 'ARK', 'Roblox', 'CS2', 'Garry\'s Mod', 'TeamSpeak', 'Autre jeu'],
  WEBSITE: ['Blog gaming', 'Wiki', 'Forum', 'Site communautaire', 'Actualités', 'Autre site'],
  APP: ['Application mobile', 'Application desktop', 'Extension navigateur'],
  DISCORD: ['Communauté gaming', 'Serveur de jeu officiel', 'Communauté générale'],
  LAUNCHER: ['LaunchAura', 'Launcher Minecraft', 'Launcher personnalisé'],
  OTHER: ['Autre'],
}

export const CAMPAIGN_TYPE_LABELS: Record<string, string> = {
  TEXT: 'Message texte',
  IMAGE_BANNER: 'Bannière image',
  VIDEO: 'Vidéo',
  OFFER: 'Offre récompensée',
}
