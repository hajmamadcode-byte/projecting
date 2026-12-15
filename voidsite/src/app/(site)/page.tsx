import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings, getPlayerCount, parseFeatures } from "@/lib/settings";
import { formatToman, toPersianDigits } from "@/lib/utils";
import { CopyIp } from "@/components/copy-ip";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import {
  UsersIcon,
  GamepadIcon,
  ShopIcon,
  ShieldIcon,
  ArrowLeftIcon,
  PackageIcon,
  ClockIcon,
  StarIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

async function loadData() {
  const settings = await getSettings().catch(() => null);
  if (!settings) return null;
  const [players, products] = await Promise.all([
    getPlayerCount(settings).catch(() => ({ count: null, online: false })),
    prisma.product
      .findMany({
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 4,
      })
      .catch(() => []),
  ]);
  return { settings, players, products, features: parseFeatures(settings.features_json) };
}

export default async function HomePage() {
  const data = await loadData();

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-black">وید استار امسی</h1>
        <p className="mt-4 text-muted-foreground">
          در حال حاضر اتصال به دیتابیس برقرار نیست. لطفاً بعداً تلاش کنید.
        </p>
      </div>
    );
  }

  const { settings, players, products, features } = data;

  return (
    <>
      {/* قهرمان صفحه */}
      <section className="relative overflow-hidden">
        {settings.hero_bg_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.hero_bg_url}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="pointer-events-none absolute inset-0 bg-stars" />
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-primary/25 blur-[120px] animate-aurora" />
          <div className="absolute top-40 left-1/4 h-80 w-80 rounded-full bg-accent/20 blur-[120px] animate-aurora [animation-delay:-6s]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-10 text-center lg:pt-16">
          <Reveal>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
              <span className={`h-2 w-2 rounded-full ${players.online ? "animate-pulse bg-emerald-400" : "bg-amber-400"}`} />
              {players.online
                ? `سرور آنلاین — ${players.count !== null ? toPersianDigits(players.count) : "—"} بازیکن در بازی`
                : players.count !== null
                  ? `${toPersianDigits(players.count)} بازیکن آنلاین`
                  : "وضعیت سرور در حال بررسی…"}
            </span>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="mt-6 text-4xl font-black leading-[1.25] tracking-tight sm:text-5xl lg:text-6xl">
              {settings.hero_title.includes(" ")
                ? settings.hero_title.split(" ").slice(0, -1).join(" ") + " " 
                : settings.hero_title}
              {settings.hero_title.includes(" ") && (
                <span className="text-gradient">{settings.hero_title.split(" ").slice(-1)[0]}</span>
              )}
              {!settings.hero_title.includes(" ") && null}
            </h1>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              {settings.hero_subtitle}
            </p>
          </Reveal>

          {settings.motd && (
            <Reveal delay={0.25}>
              <p className="glass mx-auto mt-6 max-w-xl rounded-2xl px-4 py-3 text-sm text-gold">
                {settings.motd}
              </p>
            </Reveal>
          )}

          <Reveal delay={0.3}>
            <div className="mt-9 flex justify-center">
              <CopyIp ip={settings.server_ip} large />
            </div>
          </Reveal>

          <Reveal delay={0.4}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg">
                  <GamepadIcon className="h-5 w-5" />
                  همین حالا بازی کن
                </Button>
              </Link>
              <Link href="/shop">
                <Button size="lg" variant="outline">
                  <ShopIcon className="h-5 w-5" />
                  مشاهده فروشگاه
                </Button>
              </Link>
            </div>
          </Reveal>

          {players.count !== null && (
            <Reveal delay={0.5}>
              <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <UsersIcon className="h-4 w-4 text-primary" />
                هم‌اکنون {toPersianDigits(players.count)} بازیکن در سرور آنلاین هستند.
              </p>
            </Reveal>
          )}
        </div>
      </section>

      {/* ویژگی‌ها (از پنل مدیریت / CMS) */}
      {features.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black sm:text-4xl">
              چرا <span className="text-gradient">وید استار</span>؟
            </h2>
            <p className="mt-4 text-muted-foreground">
              تجربه‌ای متفاوت از ماینکرفت فارسی؛ امن، پایدار و پر از ایونت.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title + i} delay={i * 0.08}>
                <div className="group glass h-full rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/25 to-accent/15 text-primary transition-transform duration-300 group-hover:scale-110">
                    <StarIcon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* محصولات منتخب فروشگاه */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">
              منتخب <span className="text-gradient">فروشگاه</span>
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              رنک‌ها و آیتم‌های ویژه برای تجربه بهتر در بازی.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:gap-3"
          >
            مشاهده همه محصولات
            <ArrowLeftIcon className="h-4 w-4" />
          </Link>
        </Reveal>

        {products.length === 0 ? (
          <Reveal className="glass mt-8 rounded-3xl p-8 text-center text-sm text-muted-foreground">
            به‌زودی محصولات جدید به فروشگاه اضافه می‌شود.
          </Reveal>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
                <div className="group glass flex h-full flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt={p.name} className="h-36 w-full object-cover" />
                  ) : (
                    <div className="grid h-36 place-items-center bg-gradient-to-br from-primary/25 to-accent/10 text-primary">
                      <PackageIcon className="h-10 w-10" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-bold">{p.name}</h3>
                    {p.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-6 text-muted-foreground">{p.description}</p>
                    )}
                    <div className="mt-auto pt-4">
                      <p className="text-sm font-black text-gold">{formatToman(p.price)}</p>
                      <a
                        href={p.purchaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 block"
                      >
                        <Button className="w-full" size="sm">
                          خرید
                          <ArrowLeftIcon className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* نحوه ورود */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-black sm:text-4xl">
            فقط سه قدم تا <span className="text-gradient">بازی</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { n: "۱", t: "ثبت‌نام کن", d: "با نام کاربری ماینکرفت خودت در کمتر از یک دقیقه حساب بساز." },
            { n: "۲", t: "IP را کپی کن", d: "آی‌پی سرور را با یک کلیک کپی و در بخش Multiplayer بازی اضافه کن." },
            { n: "۳", t: "وارد سرور شو", d: "همان لحظه وارد وید استار شو و ماجراجویی را شروع کن." },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="glass relative h-full rounded-3xl p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
                <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-xl font-black text-white shadow-lg shadow-primary/30">
                  {s.n}
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* پشتیبانی و CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-6">
        <Reveal>
          <div className="glass flex flex-col items-center gap-5 rounded-4xl p-8 text-center sm:p-10 md:flex-row md:text-right">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/30 to-accent/20 text-primary">
              <ShieldIcon className="h-8 w-8" />
            </span>
            <div className="flex-1">
              <h3 className="text-xl font-black">پشتیبانی سریع و حرفه‌ای</h3>
              <p className="mt-2 flex items-center justify-center gap-2 text-sm leading-7 text-muted-foreground md:justify-start">
                <ClockIcon className="h-4 w-4 shrink-0 text-primary" />
                تیکت‌های شما ظرف ۲۴ ساعت پاسخ داده خواهد شد.
              </p>
            </div>
            <Link href="/panel/tickets">
              <Button size="lg">
                ثبت تیکت پشتیبانی
                <ArrowLeftIcon className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
