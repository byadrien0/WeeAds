import Stripe from 'stripe'
import { BASE_URL } from '@/lib/brand'

let stripeClient: Stripe | null = null

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-02-24.acacia',
    })
  }
  return stripeClient
}

/** Crée un compte Stripe Connect Express pour un éditeur. */
export async function createConnectAccount(email: string | null): Promise<string> {
  const account = await getStripe().accounts.create({
    type: 'express',
    email: email ?? undefined,
    capabilities: { transfers: { requested: true } },
    business_type: 'individual',
    metadata: { platform: 'weeads' },
  })
  return account.id
}

/** Lien d'onboarding Stripe (à ouvrir par l'éditeur pour finaliser son compte). */
export async function createConnectOnboardingLink(accountId: string): Promise<string> {
  const link = await getStripe().accountLinks.create({
    account: accountId,
    refresh_url: `${BASE_URL}/dashboard/portefeuille?stripe=refresh`,
    return_url: `${BASE_URL}/dashboard/portefeuille?stripe=ok`,
    type: 'account_onboarding',
  })
  return link.url
}

/** Vrai si le compte Connect peut recevoir des virements (onboarding terminé). */
export async function isConnectPayoutReady(accountId: string): Promise<boolean> {
  const account = await getStripe().accounts.retrieve(accountId)
  return Boolean(account.payouts_enabled && account.charges_enabled)
}

/** Virement de la part de l'éditeur vers son compte Connect (en centimes). */
export async function transferToConnect(accountId: string, amountCents: number, ref: string): Promise<string> {
  const transfer = await getStripe().transfers.create({
    amount: amountCents,
    currency: 'eur',
    destination: accountId,
    metadata: { platform: 'weeads', ref },
  })
  return transfer.id
}
