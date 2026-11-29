"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, CheckCircle2, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatDate } from "@/lib/utils";

export type ChatReply = {
  id: string;
  message: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
};
export type ChatTicket = {
  id: string;
  subject: string;
  message: string;
  status: string;
  category?: string;
  image?: string | null;
  createdAt: string;
  replies: ChatReply[];
};

const categoryLabel: Record<string, string> = {
  general: "سوالات عمومی",
  bug: "گزارش باگ",
  feedback: "نظرات",
};

const statusLabel: Record<string, string> = {
  open: "باز",
  answered: "پاسخ داده‌شده",
  closed: "بسته",
};

type Props = {
  ticket: ChatTicket;
  me: { role: "user" | "admin"; name: string };
  onSent?: () => void;
  onToggleClose?: (t: ChatTicket) => void;
};

export function TicketChat({ ticket, me, onSent, onToggleClose }: Props) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState(me.role === "admin" ? "مدیر پشتیبانی" : me.name);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket.replies.length]);

  const isClosed = ticket.status === "closed";
  const canSend = me.role === "admin" || !isClosed;

  async function send() {
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          me.role === "admin" ? { message: text, authorName } : { message: text },
        ),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "ارسال ناموفق بود");
      }
      setText("");
      onSent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="glass flex h-[75vh] flex-col rounded-3xl p-4">
      {/* سربرگ */}
      <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold">{ticket.subject}</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {ticket.category && (
              <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[10px] text-primary">
                {categoryLabel[ticket.category] ?? ticket.category}
              </span>
            )}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px]",
                isClosed
                  ? "bg-muted text-muted-foreground"
                  : ticket.status === "answered"
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-amber-500/15 text-amber-500",
              )}
            >
              {statusLabel[ticket.status]}
            </span>
            {formatDate(ticket.createdAt)}
          </p>
        </div>
        {onToggleClose && (
          <Button variant="outline" size="sm" onClick={() => onToggleClose(ticket)}>
            <CheckCircle2 className="h-4 w-4" />
            {isClosed ? "بازکردن" : "بستن"}
          </Button>
        )}
      </div>

      {/* پیام‌ها */}
      <div className="flex-1 space-y-3 overflow-auto py-4">
        {/* پیام اولیه کاربر */}
        <div className="flex justify-end">
          <div className="max-w-[80%] rounded-2xl bg-accent/10 p-3 text-sm leading-7">
            <p className="mb-1 flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
              <UserIcon className="h-3 w-3" /> {me.role === "user" ? me.name : "کاربر"} ·{" "}
              {formatDate(ticket.createdAt)}
            </p>
            {ticket.message}
            {ticket.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ticket.image}
                alt="پیوست"
                className="mt-2 max-h-64 rounded-xl border border-border object-contain"
              />
            )}
          </div>
        </div>

        {ticket.replies.map((r) => {
          const own = r.authorRole === me.role;
          return (
            <div key={r.id} className={cn("flex", own ? "justify-start" : "justify-end")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl p-3 text-sm leading-7",
                  own ? "bg-primary/12" : "bg-muted/60",
                )}
              >
                <p className="mb-1 flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                  {r.authorRole === "admin" ? (
                    <>
                      {r.authorName} جواب شما رو داد
                    </>
                  ) : (
                    <>{r.authorName}</>
                  )}
                  <span className="font-normal opacity-70">· {formatDate(r.createdAt)}</span>
                </p>
                {r.message}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* فرم ارسال */}
      {canSend ? (
        <div className="space-y-2 border-t border-border/60 pt-3">
          {me.role === "admin" && (
            <Input
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="اسم نمایشی (مثلاً adoanLP(بنیان‌گذار))"
              className="h-9 text-sm"
            />
          )}
          {error && (
            <div className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-500">{error}</div>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={2}
              placeholder="پیام خود را بنویسید..."
              className="flex-1 rounded-2xl border border-border bg-card/60 p-3 text-sm focus:border-primary focus:outline-none"
            />
            <Button onClick={send} disabled={sending || !text.trim()}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              ارسال
            </Button>
          </div>
        </div>
      ) : (
        <div className="border-t border-border/60 pt-3 text-center text-sm text-muted-foreground">
          این تیکت بسته شده است.
        </div>
      )}
    </div>
  );
}