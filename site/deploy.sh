#!/usr/bin/env bash
# اسکریپت سریع استقرار روی VM اوبونتو (Oracle Always Free و مشابه)
set -e

echo "==> نصب Docker (اگر نبود)"
if ! command -v docker >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y docker.io docker-compose-v2
fi

echo "==> ساخت AUTH_SECRET اگر نبود"
if [ ! -f .env ]; then
  SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))" 2>/dev/null || openssl rand -hex 48)
  echo "AUTH_SECRET=$SECRET" > .env
  echo "AUTH_SECRET ساخته شد و در .env ذخیره شد."
fi

echo "==> ساخت و اجرای کانتینر"
docker compose up -d --build

echo "==> وضعیت"
docker compose ps
echo "سایت روی http://localhost:3000 بالا آمد. برای لینک عمومی: cloudflared tunnel --url http://localhost:3000"