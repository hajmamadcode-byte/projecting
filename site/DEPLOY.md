# راه‌اندازی دائمی و رایگان (مستقل از سیستم شما)

این پروژه بهصورت کامل برای استقرار آماده شده است. دو گزینه:

## گزینه ۱ (پیشنهادی) — Oracle Cloud Always Free VM + Docker
یک VM رایگان برای همیشه (۴ هسته ARM / ۲۴ گیگ رم) + دیسک پایدار. دادهها (SQLite) روی دیسک VM میمانند.

### مراحل
۱. در https://www.oracle.com/cloud/free/ یک اکانت Always Free بسازید و یک VM (Ampere A1) با اوبونتو ۲۲.۰۴ بسازید.
۲. به VM وصل شوید و Docker را نصب کنید:
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
```
۳. ریپو را کلون کنید (یا image ساختهشده را pull کنید):
```bash
git clone https://github.com/hajmamadcode-byte/arman-web.git
cd arman-web
```
۴. یک کلید مخفی طولانی بسازید و در فایل `.env` بگذارید:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
echo "AUTH_SECRET=خروجی_بالا" > .env
```
۵. اجرا:
```bash
docker compose up -d --build
```
۶. (اختیاری ولی پیشنهادی) دامنه اختصاصی + Cloudflare Tunnel برای لینک دائمی و HTTPS:
```bash
# نصب cloudflared
wget -q https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -O cloudflared
chmod +x cloudflared && sudo mv cloudflared /usr/local/bin/
# اجرای تونل
cloudflared tunnel --url http://localhost:3000
```
برای دامنه دائمی، یک دامنه (مثلاً از Cloudflare) بخرید و named tunnel بسازید تا آدرس ثابت داشته باشید.

## گزینه ۲ — Vercel + Neon Postgres (بدون سرور)
۱. دیتابیس را از SQLite به Postgres منتقل کنید: در `prisma/schema.prisma` مقدار `provider` را به `postgresql` تغییر دهید و `DATABASE_URL` را به آدرس Neon بدهید، سپس `npx prisma db push`.
۲. ریپوی گیتهاب را به Vercel وصل کنید (Import Project) و متغیرهای `DATABASE_URL` و `AUTH_SECRET` را تنظیم کنید.
۳. دیپلوی خودکار روی `https://<name>.vercel.app` انجام میشود.

## نکته امنیتی
- فایل `.env` هرگز در ریپو قرار نمیگیرد (در `.gitignore` است).
- `AUTH_SECRET` را حتماً پیش از اجرا تغییر دهید.