"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  HomeIcon,
  ShopIcon,
  PanelIcon,
  TicketIcon,
  LoginIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { SiteSettings } from "@/lib/settings";

type PublicUser = { username: string; role: string } | null;

const links = [
  { href: "/", label: "خانه", Icon: HomeIcon },
  { href: "/shop", label: "فروشگاه", Icon: ShopIcon },
  { href: "/panel", label: "پنل کاربری", Icon: PanelIcon },
  { href: "/panel/tickets", label: "پشتیبانی و تیکت", Icon: TicketIcon },
];

interface NavbarProps {
  settings: SiteSettings;
}

export function Navbar({ settings }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<PublicUser>(null);
  const [scrolled, setScrolled] = useState(false);

  const logoSrc = settings?.logo_url || "/logo.svg";

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "py-2" : "py-3")}>
      <nav
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 transition-all duration-300 md:px-6",
          scrolled ? "glass py-2 shadow-lg shadow-black/40" : "bg-transparent py-2",
        )}
      >
        <Link href="/" className="flex items-center gap-2">
          <Logo src={logoSrc} width={32} height={32} className="drop-shadow-sm" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight">
              وید استار<span className="text-gradient"> امسی</span>
            </span>
            <span className="block text-[10px] tracking-widest text-muted-foreground" dir="ltr">
              VOIDSTARMC
            </span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                title={l.label}
                aria-label={l.label}
                aria-current={pathname === l.href ? "page" : undefined}
                className={cn(
                  "glass flex h-10 items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold transition-all",
                  pathname === l.href
                    ? "border-primary/30 bg-primary/15 text-primary shadow-lg shadow-primary/10"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-foreground",
                )}
              >
                <l.Icon className="h-4 w-4" />
                <span>{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="glass rounded-full px-3 py-1.5 text-xs text-muted-foreground" dir="ltr">
                {user.username}
              </span>
              <Button variant="outline" size="sm" onClick={() => router.push("/panel")}>
                <PanelIcon className="h-4 w-4" />
                پنل
              </Button>
              {user.role === "admin" && (
                <Button variant="outline" size="sm" onClick={() => router.push("/admin")}>
                  مدیریت
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogoutIcon className="h-4 w-4" />
                خروج
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button variant="ghost" size="sm" onClick={() => router.push("/login")}>
                <LoginIcon className="h-4 w-4" />
                ورود
              </Button>
              <Button size="sm" onClick={() => router.push("/register")}>
                ثبت‌نام
              </Button>
            </div>
          )}

          <button
            className="glass grid h-10 w-10 place-items-center rounded-full md:hidden"
            aria-label="منو"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="glass mx-4 mt-2 rounded-3xl p-4 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                      pathname === l.href ? "bg-primary/15 text-primary" : "text-foreground hover:bg-primary/10",
                    )}
                  >
                    <l.Icon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-col gap-2">
              {user ? (
                <>
                  <Button
                    onClick={() => {
                      setOpen(false);
                      router.push("/panel");
                    }}
                  >
                    <PanelIcon className="h-4 w-4" /> پنل کاربری
                  </Button>
                  {user.role === "admin" && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setOpen(false);
                        router.push("/admin");
                      }}
                    >
                      پنل مدیریت
                    </Button>
                  )}
                  <Button variant="outline" onClick={logout}>
                    <LogoutIcon className="h-4 w-4" /> خروج
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      setOpen(false);
                      router.push("/login");
                    }}
                  >
                    <LoginIcon className="h-4 w-4" /> ورود
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      router.push("/register");
                    }}
                  >
                    ثبت‌نام
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
