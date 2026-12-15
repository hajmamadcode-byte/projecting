import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import {
  TicketIcon,
  ShopIcon,
  SettingsIcon,
  UsersIcon,
  ShieldIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "پنل مدیریت" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [users, openTickets, products] = await Promise.all([
    prisma.user.count().catch(() => 0),
    prisma.ticket.count({ where: { status: "open" } }).catch(() => 0),
    prisma.product.count().catch(() => 0),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-10">
      <div>
        <h1 className="text-3xl font-black">
          پنل <span className="text-gradient">مدیریت</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          مدیریت تیکت‌ها، فروشگاه، تنظیمات سرور و محتوای صفحه اصلی از همینجا انجام می‌شود.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
            <UsersIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">کاربران ثبت‌شده</p>
          <p className="mt-1 text-xl font-black">{users.toLocaleString("fa-IR")}</p>
        </div>
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
            <TicketIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">تیکت‌های باز</p>
          <p className="mt-1 text-xl font-black">{openTickets.toLocaleString("fa-IR")}</p>
        </div>
        <div className="glass rounded-3xl p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <ShopIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">محصولات فروشگاه</p>
          <p className="mt-1 text-xl font-black">{products.toLocaleString("fa-IR")}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/tickets" className="glass block rounded-3xl p-6 transition hover:border-primary/40">
          <TicketIcon className="h-7 w-7 text-primary" />
          <h3 className="mt-3 font-bold">مدیریت تیکت‌ها</h3>
          <p className="mt-1 text-sm text-muted-foreground">پاسخ، باز کردن و بستن تیکت‌های پشتیبانی.</p>
          <Button className="mt-4" size="sm">مشاهده تیکت‌ها</Button>
        </Link>
        <Link href="/admin/shop" className="glass block rounded-3xl p-6 transition hover:border-primary/40">
          <ShopIcon className="h-7 w-7 text-primary" />
          <h3 className="mt-3 font-bold">مدیریت فروشگاه</h3>
          <p className="mt-1 text-sm text-muted-foreground">افزودن، ویرایش و حذف محصولات فروشگاه.</p>
          <Button className="mt-4" size="sm" variant="outline">مدیریت محصولات</Button>
        </Link>
        <Link href="/admin/settings" className="glass block rounded-3xl p-6 transition hover:border-primary/40">
          <SettingsIcon className="h-7 w-7 text-primary" />
          <h3 className="mt-3 font-bold">تنظیمات سرور و CMS</h3>
          <p className="mt-1 text-sm text-muted-foreground">IP سرور، متن‌های صفحه اصلی و ویژگی‌ها.</p>
          <Button className="mt-4" size="sm" variant="outline">تنظیمات سایت</Button>
        </Link>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldIcon className="h-4 w-4 text-primary" />
        دسترسی این بخش فقط با حساب ادمین (ساخته‌شده با اسکریپت create-admin) امکان‌پذیر است.
      </p>
    </div>
  );
}
