import Link from "next/link";
import { Sparkles, Globe, MessageCircle, Send } from "lucide-react";

const cols = [
  {
    title: "محصول",
    links: [
      { href: "/", label: "خانه" },
      { href: "/dashboard", label: "داشبورد" },
      { href: "/register", label: "شروع کنید" },
    ],
  },
  {
    title: "شرکت",
    links: [
      { href: "/about", label: "درباره ما" },
      { href: "/contact", label: "تماس با ما" },
      { href: "/legal", label: "قوانین و حریم خصوصی" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold">
              آرمان<span className="text-gradient">وب</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            آرمان وب؛ پلتفرمی مدرن، امن و دیزاین‌محور برای ساخت تجربه‌های دیجیتال
            خارق‌العاده. فارسی، راست‌چین و ریسپانسیو.
          </p>
          <div className="mt-5 flex gap-2">
            {[Globe, MessageCircle, Send].map((Icon, i) => (
              <span
                key={i}
                className="glass grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 text-sm font-bold text-foreground">{c.title}</h4>
            <ul className="space-y-3">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground transition hover:text-primary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        ساخته‌شده توسط <span className="font-bold text-gradient">adoanLP</span> با
        عشق تقدیم به همه ایرانیان ❤ | © ۱۴۰۴ آرمان وب
      </div>
    </footer>
  );
}