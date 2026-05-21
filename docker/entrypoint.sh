#!/usr/bin/env sh
set -e

# If DATABASE_URL points at a SQLite file path, make sure the parent dir exists.
# In Azure this directory is the Azure Files mount, so the DB survives restarts/redeploys.
case "${DATABASE_URL:-}" in
  file:*)
    DB_PATH="${DATABASE_URL#file:}"
    case "$DB_PATH" in
      /*) ;;                                  # absolute path — use as-is
      *)  DB_PATH="$(pwd)/$DB_PATH" ;;        # resolve relative to cwd
    esac
    DB_DIR="$(dirname "$DB_PATH")"
    if [ ! -d "$DB_DIR" ]; then
      echo "[entrypoint] creating DB directory $DB_DIR"
      mkdir -p "$DB_DIR"
    fi
    ;;
esac

echo "[entrypoint] applying Prisma schema..."
# Prefer migrations if present, otherwise push the schema (first-deploy bootstrap).
if [ -d "./prisma/migrations" ] && [ "$(ls -A ./prisma/migrations 2>/dev/null)" ]; then
  npx prisma migrate deploy
else
  npx prisma db push --accept-data-loss --skip-generate
fi

echo "[entrypoint] seeding reference data (idempotent)..."
node prisma/seed.mjs || echo "[entrypoint] seed step reported a non-fatal warning; continuing."

echo "[entrypoint] starting Next.js standalone server on :${PORT:-3000}"
exec node server.js
