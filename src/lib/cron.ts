import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

/**
 * Enveloppe commune aux routes cron : vérifie le secret `x-cron-secret`, mesure
 * la durée, et journalise succès/échec de façon structurée (fini les erreurs
 * avalées silencieusement sur les chemins critiques).
 */
export async function runCron(
  name: string,
  req: NextRequest,
  fn: () => Promise<Record<string, unknown>>
): Promise<NextResponse> {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    logger.warn('cron.unauthorized', { cron: name })
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const startedAt = Date.now()
  try {
    const result = await fn()
    logger.info('cron.ok', { cron: name, durationMs: Date.now() - startedAt, ...result })
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    logger.error('cron.failed', err, { cron: name, durationMs: Date.now() - startedAt })
    return NextResponse.json({ error: 'Erreur interne du cron.' }, { status: 500 })
  }
}
