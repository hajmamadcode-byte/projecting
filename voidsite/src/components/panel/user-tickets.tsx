"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { MAX_ATTACHMENT_BYTES, formatDate } from "@/lib/utils";
import { PaperclipIcon, SpinnerIcon, TicketIcon, ArrowLeftIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type TicketRow = {
  id: string;
  subject: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count?: { replies: number };
};

const STATUS_LABEL: Record<string, string> = {
  open: "باز",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("خواندن فایل ناموفق بود."));
    reader.readAsDataURL(file);
  });
}

export function UserTickets() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [activeCount, setActiveCount] = useState(0);
  const [maxActive, setMaxActive] = useState(3);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const res = await fetch("/api/tickets");
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTickets(data.tickets ?? []);
        setActiveCount(data.activeCount ?? 0);
        setMaxActive(data.maxActive ?? 3);
      } else {
        setError(data.error ?? "خطا در دریافت تیکت‌ها.");
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("فایل پیوست باید تصویر باشد.");
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setError("حجم فایل پیوست نباید از ۱۰ مگابایت بیشتر باشد.");
      return;
    }
    setError("");
    setImage(await fileToDataUrl(file));
    setImageName(file.name);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOkMsg("");
    setSending(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), message: message.trim(), image: image ?? undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ثبت تیکت ناموفق بود.");
        return;
      }
      setSubject("");
      setMessage("");
      setImage(null);
      setImageName("");
      setOkMsg("تیکت شما ثبت شد؛ به‌زودی پاسخ می‌دهیم.");
      await load();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSending(false);
    }
  }

  const atLimit = activeCount >= maxActive;

  return (
    <div className="space-y-6">
      {/* ساخت تیکت جدید */}
      <form onSubmit={create} className="glass rounded-4xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <TicketIcon className="h-5 w-5 text-primary" />
            ثبت تیکت جدید
          </h2>
          <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
            تیکت فعال: {activeCount} از {maxActive}
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <Label htmlFor="subject">موضوع</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثلاً مشکل در ورود به سرور"
              required
              disabled={atLimit}
            />
          </div>
          <div>
            <Label htmlFor="message">شرح مشکل</Label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="مشکل خود را با جزئیات بنویسید..."
              className="w-full rounded-2xl border border-border bg-background/50 p-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
              required
              disabled={atLimit}
            />
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickFile} />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={atLimit}
            >
              <PaperclipIcon className="h-4 w-4" />
              پیوست تصویر (حداکثر ۱۰ مگابایت)
            </Button>
            {imageName && <span className="text-xs text-muted-foreground" dir="ltr">{imageName}</span>}
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
          )}
          {okMsg && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{okMsg}</p>
          )}
          {atLimit && !error && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
              حداکثر {maxActive} تیکت فعال دارید. برای ثبت تیکت جدید، ابتدا یکی از تیکت‌های باز را از گفت‌وگو با پشتیبانی پیگیری کنید.
            </p>
          )}

          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sending || atLimit}>
            {sending ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <TicketIcon className="h-5 w-5" />}
            ارسال تیکت
          </Button>
        </div>
      </form>

      {/* لیست تیکت‌ها */}
      <div className="glass rounded-4xl p-6 sm:p-7">
        <h2 className="text-lg font-bold">تیکت‌های من</h2>
        {loading ? (
          <div className="grid place-items-center py-14 text-muted-foreground">
            <SpinnerIcon className="h-7 w-7 animate-spin" />
          </div>
        ) : tickets.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">هنوز تیکتی ثبت نکرده‌اید.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border/50">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/panel/tickets/${t.id}`}
                  className="group flex items-center justify-between gap-3 py-4 transition hover:bg-primary/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium group-hover:text-primary">{t.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      آخرین بروزرسانی: {formatDate(t.updatedAt)}
                      {t._count ? ` • ${t._count.replies} پیام` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                        t.status === "closed"
                          ? "border-red-500/30 bg-red-500/15 text-red-400"
                          : t.status === "answered"
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                            : "border-amber-500/30 bg-amber-500/15 text-amber-400",
                      )}
                    >
                      {STATUS_LABEL[t.status] ?? t.status}
                    </span>
                    <ArrowLeftIcon className="h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
