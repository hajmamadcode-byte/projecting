import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  PanelIcon,
  TicketIcon,
  ShopIcon,
  ShieldIcon,
  ClockIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "پنل کاربری" };
export const dynamic = "force-dynamic";

export default async function PanelPage() {
  const user = (await getCurrentUser())!;
  const activeTickets = await prisma.ticket
    .count({ where: { userId: user.id, status: { in: ["open", "answered"] } } })
    .catch(() => 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pb-10">
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-l from-primary via-accent to-primary p-7 text-white sm:p-9">
        <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
        <div className="relative">
          <p className="flex items-center gap-2 text-sm text-white/80">
            <PanelIcon className="h-4 w-4" /> پنل کاربری وید استار
          </p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">
            سلام، <span dir="ltr">{user.username}</span> 👋
          </h1>
          <p className="mt-2 max-w-md text-sm text-white/85">
            از اینجا تیکت پشتیبانی ثبت کنید و به فروشگاه دسترسی داشته باشید.
            تیکت‌های شما ظرف ۲۴ ساعت پاسخ داده خواهد شد.
          </p>
        </div>
      </div>

      {user.warning && (
        <div className="flex items-start gap-3 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-400">
          <ShieldIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">اخطار از طرف مدیریت</p>
            <p className="mt-1 text-sm leading-6">{user.warning}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
            <TicketIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">تیکت فعال</p>
          <p className="mt-1 font-bold">{activeTickets} از ۳</p>
        </div>
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">نقش کاربری</p>
          <p className="mt-1 font-bold">{user.role === "admin" ? "مدیر سرور" : "بازیکن"}</p>
        </div>
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
            <ClockIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">تاریخ عضویت</p>
          <p className="mt-1 font-bold">{formatDate(user.createdAt)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/panel/tickets" className="glass block rounded-3xl p-6 transition hover:border-primary/40">
          <TicketIcon className="h-7 w-7 text-primary" />
          <h3 className="mt-3 text-lg font-bold">پشتیبانی و تیکت‌ها</h3>
          <p className="mt-1 text-sm leading-7 text-muted-foreground">
            ثبت تیکت جدید، پیگیری پاسخ‌ها و گفت‌وگوی زنده با تیم پشتیبانی.
          </p>
          <Button className="mt-4" size="sm">مدیریت تیکت‌ها</Button>
        </Link>
        <Link href="/shop" className="glass block rounded-3xl p-6 transition hover:border-primary/40">
          <ShopIcon className="h-7 w-7 text-primary" />
          <h3 className="mt-3 text-lg font-bold">فروشگاه سرور</h3>
          <p className="mt-1 text-sm leading-7 text-muted-foreground">
            مشاهده رنک‌ها و آیتم‌های ویژه و خرید مستقیم با لینک پرداخت.
          </p>
          <Button className="mt-4" size="sm" variant="outline">رفتن به فروشگاه</Button>
        </Link>
      </div>

      <div className="glass rounded-4xl p-6">
        <h3 className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-lg font-black text-white">
            {user.username.charAt(0).toUpperCase()}
          </span>
          <span>
            <span className="block font-bold" dir="ltr">{user.username}</span>
            <span className="block text-xs text-muted-foreground">
              {user.email || "ایمیل ثبت نشده است"}
            </span>
          </span>
        </h3>
      </div>
    </div>
  );
}
