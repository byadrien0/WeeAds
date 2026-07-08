import { z } from 'zod'

/** Restricts URLs to http(s) to prevent javascript:/data:/file: scheme abuse in redirects and assets. */
const httpUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .url()
    .refine((url) => url.startsWith('http://') || url.startsWith('https://'), 'URL http(s) requise')

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nom trop court').max(60),
  email: z.string().trim().toLowerCase().email('Email invalide'),
  password: z
    .string()
    .min(10, 'Le mot de passe doit contenir au moins 10 caractères')
    .max(128)
    .regex(/[A-Z]/, 'Doit contenir une majuscule')
    .regex(/[a-z]/, 'Doit contenir une minuscule')
    .regex(/[0-9]/, 'Doit contenir un chiffre'),
  referralCode: z.string().trim().max(40).optional().nullable(),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
})

export const placementTypeEnum = z.enum(['GAME_SERVER', 'WEBSITE', 'APP', 'DISCORD', 'LAUNCHER', 'OTHER'])

export const createPlacementSchema = z.object({
  name: z.string().trim().min(2).max(80),
  type: placementTypeEnum,
  category: z.string().trim().max(40).optional().nullable(),
  countryCode: z.string().trim().length(2).optional().nullable(),
  language: z.string().trim().max(10).optional().nullable(),
  webhookUrl: httpUrl(300).optional().nullable().or(z.literal('')),
})

export const campaignTypeEnum = z.enum(['TEXT', 'IMAGE_BANNER', 'VIDEO', 'OFFER'])
export const bidModelEnum = z.enum(['CPM', 'CPC'])

export const createCampaignSchema = z.object({
  name: z.string().trim().min(3).max(80),
  type: campaignTypeEnum,
  headline: z.string().trim().max(120).optional().nullable(),
  body: z.string().trim().max(400).optional().nullable(),
  ctaText: z.string().trim().max(40).optional().nullable(),
  targetUrl: httpUrl(500),
  assetUrl: httpUrl(500).optional().nullable().or(z.literal('')),
  bidModel: bidModelEnum,
  bidAmountCents: z.number().int().min(10).max(1_000_000),
  budgetCents: z.number().int().min(500).max(50_000_000),
  dailyCapCents: z.number().int().min(100).max(50_000_000).optional().nullable(),
  targetPlatformTypes: z.array(placementTypeEnum).min(1),
  targetCategories: z.array(z.string().trim().max(40)).max(20).default([]),
  targetCountries: z.array(z.string().trim().length(2)).max(50).default([]),
  frequencyCapPerUser: z.number().int().min(1).max(100).default(3),
  startAt: z.string().datetime().optional().nullable(),
  endAt: z.string().datetime().optional().nullable(),
  hourStart: z.number().int().min(0).max(23).optional().nullable(),
  hourEnd: z.number().int().min(0).max(23).optional().nullable(),
})

export const walletTopupSchema = z.object({
  amountCents: z
    .number()
    .int()
    .min(500, 'Dépôt minimum : 5 €')
    .max(5_000_000, 'Dépôt maximum : 50 000 € — contacte-nous pour un montant supérieur'),
})

export const totpCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Code à 6 chiffres requis'),
})

export const kycSubmitSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  birthDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (AAAA-MM-JJ)'),
  country: z.string().trim().length(2, 'Code pays ISO à 2 lettres'),
  address: z.string().trim().min(5).max(300),
  documentType: z.enum(['ID_CARD', 'PASSPORT', 'DRIVING_LICENSE']),
  documentNumber: z.string().trim().min(4).max(60),
})

export const withdrawalMethodEnum = z.enum(['STRIPE_CONNECT', 'PAYPAL', 'BANK_TRANSFER', 'CRYPTO'])

export const createWithdrawalSchema = z.object({
  amountCents: z.number().int().min(1000, 'Retrait minimum : 10 €'),
  // Par défaut Stripe Connect (virement automatique). Les autres méthodes
  // requièrent une destination manuelle (héritage / cas particuliers).
  method: withdrawalMethodEnum.default('STRIPE_CONNECT'),
  destination: z.string().trim().max(200).optional(),
})

export const apiPingSchema = z.object({
  playerCount: z.number().int().min(0).max(1_000_000).optional(),
  version: z.string().max(60).optional(),
  ip: z.string().max(60).optional(),
  port: z.number().int().min(1).max(65535).optional(),
})

export const apiImpressionSchema = z.object({
  events: z
    .array(
      z.object({
        campaignId: z.string().cuid(),
        ref: z.string().min(1).max(120),
        ts: z.number().int().optional(),
      })
    )
    .min(1)
    .max(500),
})
