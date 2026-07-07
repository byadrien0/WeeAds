#!/usr/bin/env sh
# WeeAds startup on Railway.
# Database: Railway PostgreSQL via DATABASE_URL (add a Postgres service and
# reference its DATABASE_URL on this service — see README.md).
set -e

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is missing. Add a Railway PostgreSQL service and link its DATABASE_URL variable."
  exit 1
fi

if echo "$DATABASE_URL" | grep -Eq '^file:'; then
  echo "DATABASE_URL points to SQLite, but this deployment expects PostgreSQL."
  exit 1
fi

export PRISMA_HIDE_UPDATE_MESSAGE=1
export CHECKPOINT_DISABLE=1

# Applies the Prisma schema to PostgreSQL. Safe to run on every boot (idempotent).
npx prisma db push --skip-generate --accept-data-loss

# Railway injects PORT automatically. Bind explicitly to all interfaces so the
# platform proxy can reach the Next.js server inside the container.
NEXT_PID=""

shutdown() {
  echo "Received shutdown signal, stopping Next.js cleanly..."
  if [ -n "$NEXT_PID" ]; then
    kill -TERM "$NEXT_PID" 2>/dev/null || true
    wait "$NEXT_PID" 2>/dev/null || true
  fi
  exit 0
}

trap shutdown TERM INT

./node_modules/.bin/next start --hostname 0.0.0.0 --port "${PORT:-3001}" &
NEXT_PID="$!"

wait "$NEXT_PID"
STATUS="$?"

# Railway sends SIGTERM during normal deploy replacement — treat the usual
# signal-derived statuses as a clean shutdown so it isn't classified as a crash.
if [ "$STATUS" = "130" ] || [ "$STATUS" = "143" ]; then
  exit 0
fi

exit "$STATUS"
