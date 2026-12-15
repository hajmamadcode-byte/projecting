"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MAX_ATTACHMENT_BYTES } from "@/lib/utils";
import {
  SendIcon,
  PaperclipIcon,
  SpinnerIcon,
  ClockIcon,
  ShieldIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

type Reply = {
  id: string;
  message: string;
  image: string | null;
  authorRole: string;
  createdAt: string;
  user?: { username: string } | null;
};

type TicketDetail = {
  id: string;
  subject: string;
  status: string;
  userId: string;
  user?: { username: string };
  replies: Reply[];
};

const STATUS_LABEL: Record<string, string> = {
  open: "باز",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

function statusClass(status: string) {
  if (status === "closed") return "bg-red-500/15 text-red-400 border-red-500/30";
  if (status === "answered") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  return "bg-amber-500/15 text-amber-400 border-amber-500/30";
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("خواندن فایل ناموفق بود."));
    reader.readAsDataURL(file);
  });
}

export function TicketChat({ ticketId, mode }: { ticketId: string; mode: "user" | "admin" }) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok) setTicket(data.ticket);
      else setError(data.error ?? "خطا در دریافت تیکت.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // به‌روزرسانی خودکار (شبیه چت زنده)
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 8000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ticket?.replies.length]);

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

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() && !image) return;
    setError("");
    setSending(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim(), image: image ?? undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ارسال پیام ناموفق بود.");
        return;
      }
      setMessage("");
      setImage(null);
      setImageName("");
      await load();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSending(false);
    }
  }

  async function setStatus(status: "open" | "closed") {
    setError("");
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error ?? "تغییر وضعیت ناموفق بود.");
      else await load();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    }
  }

  if (loading) {
    return (
      <div className="glass grid h-[50vh] place-items-center rounded-3xl text-muted-foreground">
        <SpinnerIcon className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="glass rounded-3xl p-8 text-center text-sm text-muted-foreground">
        {error || "تیکت یافت نشد."}
      </div>
    );
  }

  const closed = ticket.status === "closed";

  return (
    <div className="glass flex h-full flex-col rounded-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate font-bold">{ticket.subject}</h2>
          <p className="text-xs text-muted-foreground">
            {mode === "admin" && ticket.user ? (
              <>
                کاربر: <span dir="ltr">{ticket.user.username}</span>
              </>
            ) : (
              "گفت‌وگوی پشتیبانی"
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold", statusClass(ticket.status))}>
            <ClockIcon className="h-3 w-3" />
            {STATUS_LABEL[ticket.status] ?? ticket.status}
          </span>
          {mode === "admin" &&
            (closed ? (
              <Button variant="outline" size="sm" onClick={() => setStatus("open")}>
                باز کردن تیکت
              </Button>
            ) : (
              <Button variant="danger" size="sm" onClick={() => setStatus("closed")}>
                بستن تیکت
              </Button>
            ))}
        </div>
      </div>

      <div ref={scrollRef} className="max-h-[55vh] flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {ticket.replies.map((r) => {
          const mine = mode === "user" ? r.authorRole === "user" : r.authorRole === "admin";
          return (
            <div key={r.id} className={cn("flex", mine ? "justify-start" : "justify-end")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7",
                  r.authorRole === "admin"
                    ? "border border-primary/30 bg-primary/15 text-foreground"
                    : "bg-muted/60 text-foreground",
                )}
              >
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                  {r.authorRole === "admin" ? (
                    <>
                      <ShieldIcon className="h-3 w-3 text-primary" /> پشتیبانی
                    </>
                  ) : (
                    (r.user?.username ?? "شما")
                  )}
                </p>
                <p className="whitespace-pre-wrap">{r.message}</p>
                {r.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.image} alt="پیوست تیکت" className="mt-2 max-h-64 rounded-xl object-cover" />
                )}
              </div>
            </div>
          );
        })}
        {ticket.replies.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">هنوز پیامی در این تیکت نیست.</p>
        )}
      </div>

      {error && (
        <p className="mx-4 mb-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
          {error}
        </p>
      )}

      {closed && mode === "user" ? (
        <p className="border-t border-border/60 px-5 py-4 text-center text-sm text-muted-foreground">
          این تیکت بسته شده است. برای موضوع جدید، تیکت تازه ثبت کنید.
        </p>
      ) : (
        <form onSubmit={send} className="border-t border-border/60 p-4">
          {imageName && (
            <p className="mb-2 flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <span className="truncate" dir="ltr">{imageName}</span>
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setImageName("");
                }}
                className="shrink-0 text-red-400 hover:text-red-300"
              >
                حذف
              </button>
            </p>
          )}
          <div className="flex items-end gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickFile} />
            <Button
              variant="outline"
              size="md"
              onClick={() => fileRef.current?.click()}
              aria-label="پیوست تصویر (حداکثر ۱۰ مگابایت)"
              title="پیوست تصویر (حداکثر ۱۰ مگابایت)"
            >
              <PaperclipIcon className="h-5 w-5" />
            </Button>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              placeholder="پیام خود را بنویسید..."
              className="flex-1 rounded-2xl border border-border bg-background/50 p-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
              disabled={sending}
            />
            <Button type="submit" disabled={sending || (!message.trim() && !image)}>
              {sending ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <SendIcon className="h-5 w-5" />}
              ارسال
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
