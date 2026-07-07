import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { generateApiKey, generateReferralCode } from '../src/lib/crypto'

const prisma = new PrismaClient()

async function main() {
  const adminPasswordHash = await bcrypt.hash('WeeAdsAdmin123!', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@weeads.com' },
    create: {
      email: 'admin@weeads.com',
      name: 'Admin WeeAds',
      passwordHash: adminPasswordHash,
      role: 'SUPER_ADMIN',
      referralCode: generateReferralCode('admin'),
      wallet: { create: {} },
    },
    update: {},
  })

  const demoPasswordHash = await bcrypt.hash('DemoWeeAds123!', 12)
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@weeads.com' },
    create: {
      email: 'demo@weeads.com',
      name: 'Créateur Démo',
      passwordHash: demoPasswordHash,
      referralCode: generateReferralCode('demo'),
      wallet: { create: {} },
    },
    update: {},
  })

  const { prefix, hash } = generateApiKey()
  const placement = await prisma.placement.upsert({
    where: { apiKeyHash: hash },
    create: {
      userId: demoUser.id,
      name: 'Serveur SkyBlock FR',
      type: 'GAME_SERVER',
      category: 'Minecraft',
      status: 'ACTIVE',
      apiKeyPrefix: prefix,
      apiKeyHash: hash,
      lastSeenAt: new Date(),
      boostProfile: { create: { multiplier: 1.12 } },
    },
    update: {},
  })

  const campaign = await prisma.campaign.upsert({
    where: { linkCode: 'demo-campaign-link-code' },
    create: {
      advertiserId: admin.id,
      name: 'Campagne de démonstration',
      type: 'TEXT',
      status: 'ACTIVE',
      headline: 'Découvre le nouveau serveur PvP !',
      body: 'Rejoins des milliers de joueurs dès maintenant.',
      ctaText: 'Jouer maintenant',
      targetUrl: 'https://adnow-production.up.railway.app',
      linkCode: 'demo-campaign-link-code',
      bidModel: 'CPM',
      bidAmountCents: 200,
      budgetCents: 10000,
      targetPlatformTypes: ['GAME_SERVER', 'DISCORD', 'WEBSITE'],
      targetCategories: [],
      targetCountries: [],
      startAt: new Date(),
    },
    update: {},
  })

  await prisma.campaignPlacement.upsert({
    where: { campaignId_placementId: { campaignId: campaign.id, placementId: placement.id } },
    create: { campaignId: campaign.id, placementId: placement.id },
    update: {},
  })

  console.log('Seed OK —', { admin: admin.email, demoUser: demoUser.email, placementApiKeyPrefix: prefix })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
