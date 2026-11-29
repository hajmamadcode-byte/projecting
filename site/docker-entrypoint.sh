#!/bin/sh
set -e

# همگام‌سازی دیتابیس (اگر جدول نبود ساخته می‌شود)
echo "[entrypoint] applying database schema..."
npx prisma db push --skip-generate

# ساخت کاربران نمونه (idempotent — اگر بودند رد می‌شود)
echo "[entrypoint] seeding demo users (idempotent)..."
node prisma/seed.mjs || true

echo "[entrypoint] starting Next.js on :3000"
exec npx next start