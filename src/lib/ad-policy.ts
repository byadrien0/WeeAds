/**
 * Règlement publicitaire spécifique par plateforme.
 *
 * Chaque jeu/app a ses propres règles vis-à-vis de la publicité (EULA Mojang,
 * Community Standards Roblox, CGU Discord/Twitch, règles des stores…). WeeAds
 * encode ici un règlement précis et différencié par plateforme, affiché sur la
 * page d'intégration et applicable à la modération des campagnes.
 *
 * Système fermé : ces règles ne sont pas négociables côté éditeur/annonceur —
 * une campagne non conforme au règlement d'une plateforme n'y est pas diffusée.
 */

export type ExternalLinkRule = 'allowed' | 'restricted' | 'forbidden'

export interface AdPolicy {
  /** Position en une phrase. */
  summary: string
  /** Liens cliquables sortant de la plateforme. */
  externalLinks: ExternalLinkRule
  /** Public/âge cible imposé par la plateforme. */
  audience: string
  /** Règles précises appliquées (autorisé / interdit). */
  rules: string[]
  /** Référence au règlement officiel de la plateforme. */
  reference?: string
}

const EXTERNAL_LINK_LABEL: Record<ExternalLinkRule, string> = {
  allowed: 'Liens externes autorisés',
  restricted: 'Liens externes encadrés',
  forbidden: 'Liens externes interdits',
}

export function externalLinkLabel(rule: ExternalLinkRule): string {
  return EXTERNAL_LINK_LABEL[rule]
}

/** Règlement par slug d'intégration. */
export const AD_POLICIES: Record<string, AdPolicy> = {
  launchaura: {
    summary: 'Publicité de démarrage non intrusive, une seule fois par lancement.',
    externalLinks: 'allowed',
    audience: 'Selon le launcher hôte',
    rules: [
      'Une seule impression par lancement du launcher',
      "Durée d'affichage bornée (3 à 15 s), avec compte à rebours visible",
      'Pas de contenu 18+ sans ciblage par âge',
      'Respect de la charte du launcher hôte',
    ],
  },
  minecraft: {
    summary: "Conforme à l'EULA de Minecraft (Mojang / Microsoft).",
    externalLinks: 'allowed',
    audience: 'Tous publics',
    rules: [
      "Interdit : toute pub incitant à un paiement réel contre un avantage en jeu (pay-to-win) — violation de l'EULA",
      'Messages chat sponsorisés espacés, fréquence plafonnée (anti-spam)',
      "Interdit : contenu adulte, jeux d'argent non licenciés, arnaques",
      'Liens externes (Discord, site) autorisés mais modérés',
    ],
    reference: 'EULA Minecraft',
  },
  fivem: {
    summary: 'Conforme aux Conditions Cfx.re / FiveM.',
    externalLinks: 'allowed',
    audience: '16+',
    rules: [
      'Interdit : vente de contenu Rockstar / GTA, cheats, exploits',
      'Messages chat espacés, fréquence plafonnée',
      'Interdit : contenu illégal ou trompeur',
    ],
    reference: 'CGU Cfx.re',
  },
  discord: {
    summary: 'Conforme aux Conditions de Discord.',
    externalLinks: 'allowed',
    audience: '13+',
    rules: [
      'Anti-spam : fréquence plafonnée par salon',
      'Interdit : contenu trompeur, arnaque, ou NSFW hors salon prévu à cet effet',
      "Respect des règles du serveur hôte",
      'Pub politique : déclaration obligatoire',
    ],
    reference: 'Conditions Discord',
  },
  telegram: {
    summary: 'Conforme aux Conditions de Telegram.',
    externalLinks: 'allowed',
    audience: '—',
    rules: ['Interdit : contenu illégal, arnaque, malware', 'Fréquence plafonnée par canal'],
    reference: 'CGU Telegram',
  },
  roblox: {
    summary: 'Conforme aux Community Standards de Roblox — le cadre le plus strict.',
    externalLinks: 'forbidden',
    audience: 'Tous âges (contenu 9+ maximum)',
    rules: [
      'Interdit : diriger les joueurs hors de Roblox (aucun lien externe cliquable)',
      "Interdit : contenu 17+, violence réaliste, jeux d'argent, alcool, tabac",
      'Interdit : promotion de plateformes ou jeux concurrents',
      'Uniquement des visuels intégrés respectant la charte Roblox',
    ],
    reference: 'Roblox Community Standards',
  },
  twitch: {
    summary: 'Conforme aux Conditions de Twitch sur la publicité tierce.',
    externalLinks: 'restricted',
    audience: '13+',
    rules: [
      "Interdit : paris / jeux d'argent non autorisés (règles Twitch gambling)",
      'Overlay discret et non trompeur',
      'Le streamer reste responsable de sa chaîne',
    ],
    reference: 'CGU Twitch',
  },
  rust: {
    summary: 'Messages chat conformes à la communauté du serveur.',
    externalLinks: 'allowed',
    audience: '16+',
    rules: ['Interdit : cheats, exploits, contenu illégal', 'Anti-spam, fréquence plafonnée'],
  },
  'garrys-mod': {
    summary: 'Messages chat conformes aux règles du serveur.',
    externalLinks: 'allowed',
    audience: 'Tous publics',
    rules: ['Anti-spam', 'Interdit : contenu adulte ou illégal'],
  },
  teamspeak: {
    summary: 'Conforme aux Conditions de TeamSpeak.',
    externalLinks: 'allowed',
    audience: '—',
    rules: ['Fréquence plafonnée', 'Interdit : contenu illégal'],
  },
  'site-web': {
    summary: 'Publicité web standard, conforme au contenu et à l’audience du site.',
    externalLinks: 'allowed',
    audience: "Selon l'audience du site",
    rules: [
      'Interdit : contenu adulte sur un site tout public',
      'Formats non intrusifs (pas de pop-up agressif)',
      'Respect du RGPD et du consentement cookies',
    ],
  },
  wordpress: {
    summary: 'Publicité web standard, conforme au contenu et à l’audience du site.',
    externalLinks: 'allowed',
    audience: "Selon l'audience du site",
    rules: [
      'Interdit : contenu adulte sur un site tout public',
      'Formats non intrusifs',
      'Respect du RGPD et du consentement cookies',
    ],
  },
  unity: {
    summary: 'Conforme aux règles des stores (Apple App Store, Google Play).',
    externalLinks: 'restricted',
    audience: "Selon la classification de l'app",
    rules: [
      'Respect de la transparence du suivi (ATT iOS) et du consentement',
      'Vidéo récompensée : récompense claire, aucun clic forcé',
      'Interdit : contenu proscrit par les stores',
      'Interstitiels non intrusifs (pas au lancement forcé)',
    ],
    reference: 'App Store / Google Play',
  },
  unreal: {
    summary: 'Conforme aux règles des stores et plateformes de distribution.',
    externalLinks: 'restricted',
    audience: "Selon la classification de l'app",
    rules: [
      'Respect du consentement et du suivi',
      'Vidéo récompensée : récompense claire',
      'Interdit : contenu proscrit par la plateforme de distribution',
    ],
  },
  application: {
    summary: 'Conforme aux règles des stores (Apple App Store, Google Play).',
    externalLinks: 'restricted',
    audience: "Selon la classification de l'app",
    rules: [
      'Respect de la transparence du suivi (ATT iOS) et du consentement',
      'Vidéo récompensée : récompense claire, aucun clic forcé',
      'Interdit : contenu proscrit par les stores',
    ],
    reference: 'App Store / Google Play',
  },
}

/** Règlement d'une plateforme (repli générique si non spécifié). */
export function getAdPolicy(slug: string): AdPolicy {
  return (
    AD_POLICIES[slug] ?? {
      summary: 'Règles générales de contenu publicitaire WeeAds.',
      externalLinks: 'allowed',
      audience: '—',
      rules: [
        "Interdit : contenu illégal, trompeur, adulte non ciblé, jeux d'argent non licenciés, malware",
        'Modération humaine de chaque campagne avant diffusion',
      ],
    }
  )
}
