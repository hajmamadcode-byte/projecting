import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaults = {
  server_ip: "play.voidstarmc.ir",
  server_name: "وید استار امسی",
  hero_title: "به وید استار خوش آمدید",
  hero_subtitle:
    "بزرگ‌ترین سرور ماینکرفت فارسی‌زبان؛ ماجراجویی از همینجا شروع می‌شود. IP سرور را کپی کنید و وارد بازی شوید.",
  motd: "",
  hero_bg_url: "",
  player_count_fallback: "",
  features_json: JSON.stringify([
    { title: "پایداری بالا", desc: "سرور ۲۴ ساعته آنلاین با سخت‌افزار قدرتمند و آنتی‌چیت حرفه‌ای." },
    { title: "ایونت‌های هفتگی", desc: "ایونت‌های متنوع با جوایز نقدی و آیتم‌های کمیاب هر هفته برگزار می‌شود." },
    { title: "پشتیبانی سریع", desc: "تیم پشتیبانی در کمتر از ۲۴ ساعت به تیکت شما پاسخ می‌دهد." },
  ]),
};

async function main() {
  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }
  console.log("تنظیمات پیش‌فرض ثبت شد.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
