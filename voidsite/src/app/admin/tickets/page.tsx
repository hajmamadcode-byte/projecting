import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { TicketIcon, ArrowLeftIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "مدیریت تیکت‌ها" };
export const dynamic = "force-dynamic";

const LABEL: Record<string, string> = { open: "باز", answered: "پاسخ داده شده", closed: "بسته" };

export default async function AdminTicketsPage() {
  const tickets = await prisma.ticket
    .findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        user: { select: { username: true } },
        _count: { select: { replies: true } },
      },
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <h1 className="flex items-center gap-2 text-2xl font-black">
        <TicketIcon className="h-6 w-6 text-primary" />
        تیکت‌های کاربران
      </h1>

      <div className="glass mt-6 overflow-hidden rounded-4xl">
        {tickets.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">تیکتی ثبت نشده است.</p>
        ) : (
          <ul className="divide-y divide-border/50">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link href={`/admin/tickets/${t.id}`} className="group flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-primary/5">
                  <div className="min-w-0">
                    <p className="truncate font-medium group-hover:text-primary">{t.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span dir="ltr">{t.user.username}</span> • {formatDate(t.updatedAt)} • {t._count.replies.toLocaleString("fa-IR")} پیام
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                      t.status === "closed"
                        ? "border-red-500/30 bg-red-500/15 text-red-400"
                        : t.status === "answered"
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                          : "border-amber-500/30 bg-amber-500/15 text-amber-400",
                    )}
                  >
                    {LABEL[t.status] ?? t.status}
                  </span>
                  <ArrowLeftIcon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
