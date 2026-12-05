"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  HomeIcon,
  WebsiteBuildIcon,
  PlaygroundIcon,
  PhpHostIcon,
  PythonHostIcon,
  AboutIcon,
  RulesIcon,
  DashboardIcon,
  TicketIcon,
  LogoutIcon,
  SparklesIcon,
} from "@/components/icons";

type PublicUser = { name: string; email: string } | null;

const links = [
  { href: "/", label: "خانه", Icon: HomeIcon },
  { href: "/create", label: "ساخت سایت", Icon: WebsiteBuildIcon },
  { href: "/playground", label: "زمین بازی کد", Icon: PlaygroundIcon },
  { href: "/php", label: "میزبانی PHP", Icon: PhpHostIcon },
  { href: "/python", label: "میزبانی پایتون", Icon: PythonHostIcon },
  { href: "/about", label: "درباره ما", Icon: AboutIcon },
  { href: "/legal", label: "قوانین", Icon: RulesIcon },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<PublicUser>(null);
  const [scrolled, setScrolled] = useState(false);

  // دریافت وضعیت ورود کاربر
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  // تغییر ظاهر نوار هنگام اسکرول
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
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "py-2" : "py-4",
      )}
    >
      <nav
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 transition-all duration-300 md:px-6",
          scrolled
            ? "glass py-2 shadow-lg shadow-black/5"
            : "bg-transparent py-2",
        )}
      >
        {/* لوگو */}
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
            <SparklesIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            آرمان<span className="text-gradient">وب</span>
          </span>
        </Link>

        {/* لینک‌های دسکتاپ */}
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                title={l.label}
                aria-label={l.label}
                className={cn(
                  "glass grid h-11 w-11 place-items-center rounded-2xl transition-all",
                  pathname === l.href
                    ? "bg-primary/20 text-primary shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                )}
              >
                <l.Icon className="h-5 w-5" />
              </Link>
            </li>
          ))}
        </ul>

        {/* اکشن‌ها */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                <DashboardIcon className="h-4 w-4" />
                داشبورد
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/dashboard/tickets")}
              >
                <TicketIcon className="h-4 w-4" />
                تیکت
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogoutIcon className="h-4 w-4" />
                خروج
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/login")}
              >
                ورود
              </Button>
              <Button size="sm" onClick={() => router.push("/register")}>
                ثبت‌نام
              </Button>
            </div>
          )}

          {/* دکمه منوی موبایل */}
          <button
            className="glass grid h-10 w-10 place-items-center rounded-full md:hidden"
            aria-label="منو"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* منوی موبایل */}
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
                    title={l.label}
                    aria-label={l.label}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                      pathname === l.href
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-primary/5",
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
                      router.push("/dashboard");
                    }}
                  >
                    <DashboardIcon className="h-4 w-4" /> داشبورد
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      router.push("/dashboard/tickets");
                    }}
                  >
                    <TicketIcon className="h-4 w-4" /> تیکت
                  </Button>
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
                    ورود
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