-- ============================================================
-- VoidStarMc — اسکیمای کامل دیتابیس PostgreSQL
-- معادل prisma/schema.prisma (برای ساخت دستی جداول در Supabase/Neon)
-- ============================================================

CREATE TABLE IF NOT EXISTS "User" (
  "id"           TEXT PRIMARY KEY,
  "username"     TEXT NOT NULL UNIQUE,
  "email"        TEXT UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "role"         TEXT NOT NULL DEFAULT 'user',
  "banned"       BOOLEAN NOT NULL DEFAULT false,
  "warning"      TEXT,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastSeen"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Ticket" (
  "id"        TEXT PRIMARY KEY,
  "subject"   TEXT NOT NULL,
  "status"    TEXT NOT NULL DEFAULT 'open',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "Ticket_userId_status_idx" ON "Ticket"("userId", "status");

CREATE TABLE IF NOT EXISTS "TicketReply" (
  "id"         TEXT PRIMARY KEY,
  "message"    TEXT NOT NULL,
  "image"      TEXT,
  "authorRole" TEXT NOT NULL DEFAULT 'user',
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ticketId"   TEXT NOT NULL REFERENCES "Ticket"("id") ON DELETE CASCADE,
  "userId"     TEXT REFERENCES "User"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "TicketReply_ticketId_createdAt_idx" ON "TicketReply"("ticketId", "createdAt");

CREATE TABLE IF NOT EXISTS "Product" (
  "id"          TEXT PRIMARY KEY,
  "name"        TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "price"       INTEGER NOT NULL,
  "imageUrl"    TEXT NOT NULL DEFAULT '',
  "purchaseUrl" TEXT NOT NULL,
  "active"      BOOLEAN NOT NULL DEFAULT true,
  "sortOrder"   INTEGER NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "Product_active_sortOrder_idx" ON "Product"("active", "sortOrder");

CREATE TABLE IF NOT EXISTS "Setting" (
  "key"   TEXT PRIMARY KEY,
  "value" TEXT NOT NULL
);

-- مقادیر پیش‌فرض تنظیمات (بدون هیچ داده فرضی برای آمار بازیکنان؛
-- player_count_fallback خالی می‌ماند تا عدد ساختگی نمایش داده نشود)
INSERT INTO "Setting" ("key", "value") VALUES
  ('server_ip', 'play.voidstarmc.ir'),
  ('server_name', 'وید استار امسی'),
  ('hero_title', 'به وید استار خوش آمدید'),
  ('hero_subtitle', 'بزرگ‌ترین سرور ماینکرفت فارسی‌زبان؛ ماجراجویی از همینجا شروع می‌شود. IP سرور را کپی کنید و وارد بازی شوید.'),
  ('motd', ''),
  ('hero_bg_url', ''),
  ('player_count_fallback', ''),
  ('features_json', '[{"title":"پایداری بالا","desc":"سرور ۲۴ ساعته آنلاین با سخت‌افزار قدرتمند و آنتی‌چیت حرفه‌ای."},{"title":"ایونت‌های هفتگی","desc":"ایونت‌های متنوع با جوایز نقدی و آیتم‌های کمیاب هر هفته برگزار می‌شود."},{"title":"پشتیبانی سریع","desc":"تیم پشتیبانی در کمتر از ۲۴ ساعت به تیکت شما پاسخ می‌دهد."}]')
ON CONFLICT ("key") DO NOTHING;
