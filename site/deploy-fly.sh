#!/usr/bin/env bash
# دیپلوی ۲۴/۷ روی Fly.io — نیازمند FLY_API_TOKEN (و اختیاری FLY_ORG)
# استفاده: FLY_API_TOKEN=xxx AUTH_SECRET=... ADMIN_PASSWORD=... NEXT_PUBLIC_SITE_URL=https://... ./deploy-fly.sh
set -euo pipefail

: "${FLY_API_TOKEN:?FLY_API_TOKEN را تنظیم کنید}"
: "${AUTH_SECRET:?AUTH_SECRET را تنظیم کنید}"
: "${ADMIN_PASSWORD:?ADMIN_PASSWORD را تنظیم کنید}"

if ! command -v flyctl >/dev/null 2>&1; then
  echo "[deploy] نصب flyctl..."
  curl -fsSL https://fly.io/install.sh | sh
fi
export PATH="$HOME/.fly/bin:$PATH"

echo "[deploy] بررسی ورود..."
flyctl auth whoami

echo "[deploy] ساخت اپ (اگر نبود)..."
flyctl launch --no-deploy --copy-config --name arman-web --region ams ${FLY_ORG:+--org "$FLY_ORG"} || true

echo "[deploy] ساخت دیسک پایدار..."
flyctl volumes create data --size 1 || true

echo "[deploy] تنظیم secrets..."
flyctl secrets set \
  AUTH_SECRET="$AUTH_SECRET" \
  ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-}" \
  DATABASE_URL="file:/data/dev.db" || true

echo "[deploy] دیپلوی..."
flyctl deploy --remote-only

echo "[deploy] تمام شد. آدرس: https://arman-web.fly.dev"