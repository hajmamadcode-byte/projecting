"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Send, Plus, Loader2, Ticket as TicketIcon, MessageSquare, ChevronLeft, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatDate } from "@/lib/utils";

type Ticket = {
  id: string;
  subject: string;
  message: string;
  status: string;
  category: string;
  createdAt: string;
  replies: { id: string }[];
};

const statusLabel: Record<string, string> = { open: "باز", answered: "پاسخ داده‌شده", closed: "بسته" };
const categoryLabel: Record<string, string> = {
  general: "سوالات عمومی",
  bug: "گزارش باگ",
  feedback: "نظرات",
};

export function UserTickets() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const [image, setImage] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2_500_000) {
      setError("حجم تصویر باید کمتر از ۲.۵ مگابایت باشد.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  async function load() {
    setLoading(true);
    const res = await fetch("/api/tickets");
    const data = await res.json().catch(() => ({}));
    setTickets(data.tickets ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message, category, image: image || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "ثبت تیکت ناموفق");
      setSubject("");
      setMessage("");
      setImage("");
      setCategory("general");
      if (data.ticket?.id) router.push(`/dashboard/tickets/${data.ticket.id}`);
      else await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="glass rounded-3xl p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Plus className="h-5 w-5 text-primary" /> ثبت تیکت جدید
        </h2>
        <div className="mt-4 space-y-3">
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="موضوع" required />
          <div>
            <label className="mb-2 block text-sm text-muted-foreground">دسته‌بندی</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-2xl border border-border bg-card/60 p-3 text-sm focus:border-primary focus:outline-none"
            >
              <option value="general">سوالات عمومی</option>
              <option value="bug">گزارش باگ</option>
              <option value="feedback">نظرات</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm text-muted-foreground">تصویر (اختیاری)</label>
            {image ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="پیوست" className="h-32 rounded-2xl border border-border object-cover" />
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-red-500 text-white"
                  aria-label="حذف تصویر"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground hover:border-primary">
                <ImageIcon className="h-4 w-4" /> انتخاب تصویر
                <input type="file" accept="image/*" onChange={onImage} className="hidden" />
              </label>
            )}
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="شرح مشکل یا سوال خود را بنویسید..."
            required
            className="w-full rounded-2xl border border-border bg-card/60 p-4 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
          />
          {error && <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div>}
          <Button type="submit" disabled={creating}>
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} ارسال تیکت
          </Button>
        </div>
      </form>

      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <TicketIcon className="h-5 w-5 text-primary" /> تیکت‌های من
        </h2>
        {loading ? (
          <div className="glass grid place-items-center rounded-3xl p-10 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="glass rounded-3xl p-10 text-center text-muted-foreground">
            هنوز تیکتی ثبت نکرده‌اید.
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <Link
                key={t.id}
                href={`/dashboard/tickets/${t.id}`}
                className="glass flex items-center justify-between gap-3 rounded-3xl p-5 transition hover:border-primary/40"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate font-bold">
                    {t.subject}
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                      {categoryLabel[t.category] ?? t.category}
                    </span>
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    {formatDate(t.createdAt)}
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {t.replies.length} پاسخ
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px]",
                      t.status === "closed"
                        ? "bg-muted text-muted-foreground"
                        : t.status === "answered"
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-amber-500/15 text-amber-500",
                    )}
                  >
                    {statusLabel[t.status]}
                  </span>
                  <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}