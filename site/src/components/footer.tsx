import Link from "next/link";
import { Sparkles, Ticket } from "lucide-react";
import {
  HomeIcon,
  WebsiteBuildIcon,
  PhpHostIcon,
  PythonHostIcon,
  AboutIcon,
  RulesIcon,
  DashboardIcon,
  TicketIcon,
} from "@/components/icons";

const cols = [
  {
    title: "محصول",
    links: [
      { href: "/", label: "خانه", Icon: HomeIcon },
      { href: "/create", label: "ساخت سایت", Icon: WebsiteBuildIcon },
      { href: "/php", label: "میزبانی PHP", Icon: PhpHostIcon },
      { href: "/python", label: "میزبانی پایتون", Icon: PythonHostIcon },
    ],
  },
  {
    title: "حساب",
    links: [
      { href: "/dashboard", label: "داشبورد", Icon: DashboardIcon },
      { href: "/dashboard/tickets", label: "تیکت و پشتیبانی", Icon: TicketIcon },
      { href: "/register", label: "شروع کنید", Icon: WebsiteBuildIcon },
    ],
  },
  {
    title: "آرمان وب",
    links: [
      { href: "/about", label: "درباره ما", Icon: AboutIcon },
      { href: "/legal", label: "قوانین و حریم خصوصی", Icon: RulesIcon },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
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
          <Link
            href="/dashboard/tickets"
            className="glass mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-muted-foreground transition hover:text-primary"
          >
            <Ticket className="h-4 w-4" />
            برای سوال، نظر، گزارش مشکل به بخش تیکت داشبورد مراجعه فرمایید
          </Link>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 text-sm font-bold text-foreground">{c.title}</h4>
            <ul className="space-y-3">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
                  >
                    <l.Icon className="h-4 w-4 shrink-0" />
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