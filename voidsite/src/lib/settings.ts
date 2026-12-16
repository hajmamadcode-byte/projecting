import { prisma } from "@/lib/prisma";

export type SiteSettings = {
  server_ip: string;
  server_name: string;
  hero_title: string;
  hero_subtitle: string;
  motd: string;
  hero_bg_url: string;
  player_count_fallback: string;
  features_json: string;
  logo_url: string; // URL لوگوی سایت (اختیاری، پیش‌فرض /logo.svg)
  favicon_url: string; // URL فاویکن برای تب مرورگر (اختیاری)
};

const DEFAULTS: SiteSettings = {
  server_ip: "voidstarmc.spwn.ir:7717",
  server_name: "وید استار امسی",
  hero_title: "به وید استار خوش آمدید",
  hero_subtitle:
    "بزرگ‌ترین سرور ماینکرفت فارسی‌زبان؛ ماجراجویی از همینجا شروع می‌شود. IP سرور را کپی کنید و وارد بازی شوید.",
  motd: "",
  hero_bg_url: "",
  player_count_fallback: "",
  features_json: "[]",
  logo_url: "/logo.svg",
  favicon_url: "",
};

/** خواندن همه تنظیمات سایت از دیتابیس */
export async function getSettings(): Promise<SiteSettings> {
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out = { ...DEFAULTS };
  (Object.keys(DEFAULTS) as (keyof SiteSettings)[]).forEach((k) => {
    const v = map.get(k);
    if (v !== undefined) out[k] = v;
  });
  return out;
}

/** ذخیره دسته‌ای تنظیمات */
export async function setSettings(values: Partial<SiteSettings>) {
  for (const [key, value] of Object.entries(values)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value: value ?? "" },
      create: { key, value: value ?? "" },
    });
  }
}

export type FeatureItem = { title: string; desc: string };

/** پارس امن لیست ویژگی‌های CMS */
export function parseFeatures(json: string): FeatureItem[] {
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (f): f is FeatureItem =>
          typeof f === "object" &&
          f !== null &&
          typeof (f as FeatureItem).title === "string" &&
          typeof (f as FeatureItem).desc === "string",
      )
      .slice(0, 12);
  } catch {
    return [];
  }
}

/**
 * تعداد بازیکنان واقعی:
 * ۱) تلاش برای دریافت زنده از API وضعیت سرور ماینکرفت (mcsrvstat)
 * ۲) در صورت قطعی/عدم پاسخ، استفاده از متغیر player_count_fallback که ادمین تنظیم کرده
 * ۳) اگر هیچ‌کدام نباشد null برمی‌گردد تا عدد ساختگی نمایش داده نشود.
 */
export async function getPlayerCount(
  settings: SiteSettings,
): Promise<{ count: number | null; online: boolean }> {
  const ip = settings.server_ip.trim();
  if (ip) {
    try {
      const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(ip)}`, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 30 },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          online?: boolean;
          players?: { online?: number };
        };
        if (data.online && typeof data.players?.online === "number") {
          return { count: data.players.online, online: true };
        }
        if (data.online === false) {
          return { count: 0, online: false };
        }
      }
    } catch {
      /* سرور وضعیت در دسترس نیست؛ به متغیر fallback می‌رویم */
    }
  }
  const fallback = Number.parseInt(settings.player_count_fallback, 10);
  if (Number.isFinite(fallback) && fallback >= 0) {
    return { count: fallback, online: false };
  }
  return { count: null, online: false };
}
