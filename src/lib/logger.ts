/**
 * Logger structuré minimaliste (sans dépendance).
 * Émet du JSON une-ligne (ingérable par Railway/Datadog/Sentry).
 *
 * Point d'extension : si `SENTRY_DSN` est défini, brancher ici l'envoi vers
 * Sentry (`captureException`) sans toucher aux appelants.
 */
type Level = 'info' | 'warn' | 'error'

function emit(level: Level, message: string, context?: Record<string, unknown>) {
  const line = JSON.stringify({
    level,
    message,
    ts: new Date().toISOString(),
    ...context,
  })
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return { error: err.message, stack: err.stack, name: err.name }
  }
  return { error: String(err) }
}

export const logger = {
  info: (message: string, context?: Record<string, unknown>) => emit('info', message, context),
  warn: (message: string, context?: Record<string, unknown>) => emit('warn', message, context),
  error: (message: string, err?: unknown, context?: Record<string, unknown>) =>
    emit('error', message, { ...context, ...(err ? serializeError(err) : {}) }),
}
