"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  Home,
  Globe,
  FolderGit2,
  LifeBuoy,
  MessageSquare,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
};

const navItems = [
  { href: "/dashboard", label: "پیش‌خوان", icon: LayoutDashboard },
  { href: "/dashboard/sites", label: "مدیریت سایت‌ها", icon: FolderGit2 },
  { href: "/dashboard/tickets", label: "پشتیبانی", icon: LifeBuoy },
  { href: "/dashboard/chat", label: "پیام‌ها", icon: MessageSquare },
  { href: "/dashboard/settings", label: "تنظیمات پروفایل", icon: Settings },
  { href: "/create", label: "ساخت سایت", icon: Globe },
];

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-5">
      <Link href="/" className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <Sparkles className="h-5 w-5" />
        </span>
        <span className="text-lg font-extrabold">
          آرمان<span className="text-gradient">وب</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1">
        {navItems.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
              pathname === it.href
                ? "bg-primary/12 font-bold text-primary"
                : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
            )}
          >
            <it.icon className="h-5 w-5" />
            {it.label}
          </Link>
        ))}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-primary/5 hover:text-foreground"
        >
          <Home className="h-5 w-5" />
          بازگشت به سایت
        </Link>
      </nav>

      <div className="mt-auto space-y-3">
        <div className="glass flex items-center gap-3 rounded-2xl p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-accent font-bold text-white">
            {user.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {user.email}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-5 w-5" />
          خروج از حساب
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* سایدبار دسکتاپ */}
      <aside className="fixed inset-y-0 right-0 hidden w-72 border-l border-border/60 bg-card/40 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {/* سایدبار موبایل */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 w-72 bg-card shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute left-3 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-primary/10"
              aria-label="بستن"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* محتوا */}
      <div className="lg:mr-72">
        <header className="glass sticky top-0 z-30 flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-primary/10 lg:hidden"
              aria-label="منو"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold sm:text-lg">
              {pathname === "/dashboard/settings"
                ? "تنظیمات پروفایل"
                : pathname === "/dashboard/sites"
                  ? "مدیریت سایت‌ها"
                  : pathname === "/dashboard/tickets"
                    ? "پشتیبانی"
                    : pathname === "/dashboard/chat"
                      ? "پیام‌ها"
                      : "پیش‌خوان"}
            </h1>
          </div>
          <ThemeToggle />
        </header>

        <main className="mx-auto max-w-5xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}