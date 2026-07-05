import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import DiscordProvider from 'next-auth/providers/discord'
import GoogleProvider from 'next-auth/providers/google'
import TwitchProvider from 'next-auth/providers/twitch'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { checkRateLimit } from '@/lib/rate-limit'
import { generateReferralCode, decryptSecret, sha256Hex } from '@/lib/crypto'
import { verifyTotp } from '@/lib/totp'

const providers: NextAuthOptions['providers'] = [
  CredentialsProvider({
    name: 'Identifiants',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Mot de passe', type: 'password' },
      totp: { label: 'Code 2FA', type: 'text' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null

      const email = credentials.email.toLowerCase().trim()

      const allowed = await checkRateLimit(`login:${email}`, 10, 15 * 60 * 1000)
      if (!allowed) {
        throw new Error('Trop de tentatives. Réessaie dans quelques minutes.')
      }

      const user = await prisma.user.findUnique({ where: { email } })
      if (!user || !user.passwordHash) return null
      if (user.banned) return null

      const valid = await bcrypt.compare(credentials.password, user.passwordHash)
      if (!valid) return null

      // Double authentification : code TOTP ou code de récupération (usage unique).
      if (user.totpEnabled && user.totpSecretEnc) {
        if (!credentials.totp) throw new Error('TOTP_REQUIRED')
        const input = credentials.totp.trim()
        const secret = decryptSecret(user.totpSecretEnc)
        if (!verifyTotp(input, secret)) {
          const recoveryHash = sha256Hex(input.toUpperCase().replace(/\s/g, ''))
          if (user.totpRecoveryHashes.includes(recoveryHash)) {
            // Code de récupération valide : consommé immédiatement.
            await prisma.user.update({
              where: { id: user.id },
              data: { totpRecoveryHashes: { set: user.totpRecoveryHashes.filter((h) => h !== recoveryHash) } },
            })
          } else {
            throw new Error('TOTP_INVALID')
          }
        }
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatarUrl,
      }
    },
  }),
]

if (process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET) {
  providers.push(
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
    })
  )
}

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

if (process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET) {
  providers.push(
    TwitchProvider({
      clientId: process.env.TWITCH_CLIENT_ID,
      clientSecret: process.env.TWITCH_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: '/connexion',
    error: '/connexion',
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false

      const email = user.email.toLowerCase()
      const existing = await prisma.user.findUnique({ where: { email } })

      if (!existing) {
        const created = await prisma.user.create({
          data: {
            email,
            name: user.name || email.split('@')[0],
            avatarUrl: user.image || null,
            referralCode: generateReferralCode(user.name || email),
            wallet: { create: {} },
          },
        })
        user.id = created.id
      } else {
        if (existing.banned) return false
        user.id = existing.id
      }

      if (account?.provider && account.provider !== 'credentials') {
        await prisma.account.upsert({
          where: {
            provider_providerAccountId: {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          },
          create: {
            userId: user.id,
            type: account.type,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expires_at: account.expires_at,
            token_type: account.token_type,
            scope: account.scope,
            id_token: account.id_token,
          },
          update: {
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expires_at: account.expires_at,
          },
        })
      }

      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id
      }
      if (token.uid) {
        const dbUser = await prisma.user.findUnique({ where: { id: token.uid as string } })
        if (dbUser) {
          token.role = dbUser.role
          token.username = dbUser.username
          token.banned = dbUser.banned
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string
        session.user.role = token.role as string
        session.user.username = token.username as string | null
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
}
