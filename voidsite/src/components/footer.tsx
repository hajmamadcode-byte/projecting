import Link from "next/link";
import { HomeIcon, ShopIcon, PanelIcon, TicketIcon } from "@/components/icons";
import { CopyIp } from "@/components/copy-ip";
import { LogoServer as Logo } from "@/components/logo-server";
import { SiteSettings } from "@/lib/settings";

const cols = [
  {
    title: "دسترسی سریع",
    links: [
      { href: "/", label: "خانه", Icon: HomeIcon },
      { href: "/shop", label: "فروشگاه", Icon: ShopIcon },
      { href: "/panel", label: "پنل کاربری", Icon: PanelIcon },
      { href: "/panel/tickets", label: "پشتیبانی و تیکت", Icon: TicketIcon },
    ],
  },
];

interface FooterProps {
  settings: SiteSettings;
}

export async function Footer({ settings }: FooterProps) {
  const logoSrc = settings.logo_url || "/logo.svg";
  const ip = settings.server_ip || "voidstarmc.spwn.ir:7717";

  return (
    <footer className="relative mt-24 border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <Logo src={logoSrc} width={28} height={28} className="drop-shadow-sm" />
            <span className="text-lg font-extrabold">
              وید استار<span className="text-gradient"> امسی</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            وید استار امسی (VoidStarMc)؛ سرور ماینکرفت فارسی‌زبان با ایونت‌های هفتگی، فروشگاه
            حرفه‌ای و پشتیبانی سریع. در کمتر از ۲۴ ساعت به تیکت شما پاسخ داده می‌شود.
          </p>
          <div className="mt-5">
            <CopyIp ip={ip} />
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
        © وید استار امسی (VoidStarMc) — تمامی حقوق محفوظ است.
      </div>
    </footer>
  );
}
