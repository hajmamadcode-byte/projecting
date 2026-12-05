import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Code2, Rocket, ArrowLeft, Check, Terminal, FileCode2 } from "lucide-react";

export const metadata: Metadata = {
  title: "ساخت سایت",
  description: "ساخت سایت به سه روش ساده، حرفه‌ای و PHP؛ HTML به لینک، پروژه چندفایلی یا پروژه PHP با اجرای زنده در مرورگر.",
};

const plans = [
  {
    href: "/host",
    icon: Rocket,
    title: "ساده",
    badge: "سریع و آسان",
    desc: "یک تکه کد HTML بده و همان لحظه لینک عمومی بگیر. مناسب صفحات تک‌فایلی.",
    features: ["HTML به لینک", "بدون تنظیمات", "پیش‌نمایش زنده"],
    cta: "شروع ساده",
    accent: "from-emerald-400 to-teal-500",
  },
  {
    href: "/builder",
    icon: Code2,
    title: "حرفه‌ای",
    badge: "کامل و قدرتمند",
    desc: "پروژه چندفایلی با مدیریت فایل، پشتیبانی از همه زبان‌ها و ویرایشگر حرفه‌ای شبیه VS Code.",
    features: ["مدیریت فایل", "همه زبان‌ها", "ویرایشگر شبیه VS Code"],
    cta: "شروع حرفه‌ای",
    accent: "from-primary to-accent",
  },
  {
    href: "/php",
    icon: Terminal,
    title: "PHP",
    badge: "بخش اختصاصی",
    desc: "پروژه PHP بساز، در مرورگر اجرا کن و منتشر کن؛ همراه با ابزارهای PHP.",
    features: ["اجرای PHP در مرورگر", "ابزارهای PHP", "انتشار با لینک"],
    cta: "شروع PHP",
    accent: "from-violet-500 to-fuchsia-500",
  },
  {
    href: "/python",
    icon: FileCode2,
    title: "پایتون",
    badge: "ویژه پایتون",
    desc: "فایل و پوشه بساز، کتابخانه نصب کن و با ترمینال در مرورگر اجرا کن.",
    features: ["ترمینال", "نصب کتابخانه", "ویرایشگر و آپلود"],
    cta: "شروع پایتون",
    accent: "from-sky-500 to-blue-600",
  },
];

export default function CreatePage() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-black sm:text-5xl">
          ساخت <span className="text-gradient">سایت</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          سه روش برای ساخت و انتشار سایت؛ ساده برای سریع‌ترین راه، حرفه‌ای برای
          پروژه‌های کامل و PHP برای اجرای زندهٔ کد PHP در مرورگر.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p, i) => (
          <Reveal key={p.href} delay={i * 0.1}>
            <div className="glass flex h-full flex-col rounded-4xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
              <div className="flex items-center justify-between">
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${p.accent} text-white`}
                >
                  <p.icon className="h-7 w-7" />
                </span>
                <span className="glass rounded-full px-3 py-1 text-xs text-muted-foreground">
                  {p.badge}
                </span>
              </div>
              <h2 className="mt-5 text-2xl font-black">{p.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{p.desc}</p>
              <ul className="mt-5 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href={p.href}
                className="group mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-accent font-medium text-white shadow-lg shadow-primary/25 transition hover:scale-[1.02]"
              >
                {p.cta}
                <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              </Link>
            </div>
          </Reveal>
        ))}
      </div>

      {/* راهنمای بخش میزبانی PHP */}
      <Reveal className="mt-16">
        <div className="glass overflow-hidden rounded-4xl">
          <div className="flex flex-col gap-6 p-7 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
                <Terminal className="h-4 w-4 text-primary" /> بخش اختصاصی
              </span>
              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                میزبانی <span className="text-gradient">PHP</span>
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                پروژه PHP خود را اینجا بسازید و همان لحظه در مرورگر اجرا کنید؛ بدون
                نیاز به سرور PHP. سپس با یک دکمه منتشر کنید و لینک عمومی بگیرید.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/php"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-accent px-6 font-medium text-white shadow-lg shadow-primary/25 transition hover:scale-[1.02]"
                >
                  رفتن به میزبانی PHP
                  <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                </Link>
                <Link
                  href="/playground"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border/60 px-6 text-sm hover:bg-primary/5"
                >
                  امتحان در زمین بازی
                </Link>
              </div>
            </div>

            <ol className="grid w-full max-w-md gap-3">
              {[
                { n: "۱", t: "پروژه بساز", d: "فایل index.php را بنویس یا آپلود کن." },
                { n: "۲", t: "اجرا کن", d: "دکمه اجرا را بزن؛ PHP در مرورگر تفسیر می‌شود." },
                { n: "۳", t: "منتشر کن", d: "لینک عمومی بگیر و برای همه بفرست." },
              ].map((s) => (
                <li key={s.n} className="flex items-start gap-3 rounded-2xl border border-border/50 bg-background/30 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                    {s.n}
                  </span>
                  <div>
                    <div className="text-sm font-bold">{s.t}</div>
                    <div className="text-xs text-muted-foreground">{s.d}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="border-t border-border/50 bg-primary/5 px-7 py-3 text-xs text-muted-foreground sm:px-9">
            نکته: اجرای PHP در مرورگر انجام می‌شود؛ برای فرم‌های سنگین و دیتابیس واقعی، از
            ابزارهای PHP همین بخش استفاده کنید.
          </div>
        </div>
      </Reveal>
    </div>
  );
}