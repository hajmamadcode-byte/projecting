import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, toPersianDigits } from "@/lib/utils";
import {
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  Settings,
  Sparkles,
} from "lucide-react";
import { RatingReview } from "@/components/dashboard/rating-review";

export const metadata: Metadata = { title: "پیش‌خوان" };

export default async function DashboardPage() {
  const user = (await getCurrentUser())!;

  return (
    <div className="space-y-6">
      {/* بنر خوش‌آمد */}
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-l from-primary via-accent to-primary p-7 text-white sm:p-9">
        <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-sm text-white/80">
              <Sparkles className="h-4 w-4" /> خوش آمدید
            </p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              سلام، {user.name} 👋
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/85">
              به پیش‌خوان آرمان وب خوش آمدید. از اینجا می‌توانید پروفایل خود را
              مدیریت کنید.
            </p>
          </div>
          <Link
            href="/dashboard/settings"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-primary transition hover:scale-105"
          >
            <Settings className="h-4 w-4" />
            ویرایش پروفایل
          </Link>
        </div>
      </div>

      {/* اخطار مدیر */}
      {user.warning && (
        <div className="flex items-start gap-3 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-700 dark:text-amber-400">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">اخطار از طرف مدیریت</p>
            <p className="mt-1 text-sm leading-6">{user.warning}</p>
          </div>
        </div>
      )}

      {/* کارت‌های آماری */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: UserIcon, label: "نقش کاربری", value: user.role === "admin" ? "مدیر" : "کاربر" },
          { icon: ShieldCheck, label: "وضعیت حساب", value: "فعال و تأییدشده" },
          { icon: Calendar, label: "تاریخ عضویت", value: formatDate(user.createdAt) },
        ].map((s) => (
          <div key={s.label} className="glass rounded-3xl p-5">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/12 text-primary">
              <s.icon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <RatingReview user={{ id: user.id, name: user.name }} />

      {/* اطلاعات پروفایل */}
      <div className="glass rounded-4xl p-6 sm:p-7">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-2xl font-black text-white">
            {user.name.charAt(0)}
          </span>
          <div>
            <h3 className="text-lg font-bold">{user.name}</h3>
            <p className="text-sm text-muted-foreground">
              {user.bio || "بیوگرافی‌ای اضافه نشده است."}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl bg-muted/50 p-4">
            <Mail className="h-5 w-5 text-primary" />
            <div>
              <dt className="text-xs text-muted-foreground">ایمیل</dt>
              <dd className="text-sm font-medium" dir="ltr">
                {user.email}
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-muted/50 p-4">
            <Phone className="h-5 w-5 text-primary" />
            <div>
              <dt className="text-xs text-muted-foreground">شماره موبایل</dt>
              <dd className="text-sm font-medium" dir="ltr">
                {user.phone
                  ? toPersianDigits(user.phone)
                  : "ثبت نشده"}
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </div>
  );
}