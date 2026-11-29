"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Search, MessageSquare, Crown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, formatDate } from "@/lib/utils";

type ChatUser = { id: string; name: string; email: string; role: string; vip: boolean };
type Msg = { id: string; text: string; fromUserId: string; toUserId: string; createdAt: string };

export function Chat() {
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [meId, setMeId] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat/users")
      .then((r) => r.json())
      .then((d) => {
        setUsers(d.users ?? []);
        setMeId(d.meId ?? "");
        setSelected((s) => s ?? d.users?.[0]?.id ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function loadMessages() {
    if (!selected) return;
    const res = await fetch(`/api/chat?with=${selected}`);
    const data = await res.json().catch(() => ({}));
    setMessages(data.messages ?? []);
    setMeId(data.meId ?? meId);
  }

  useEffect(() => {
    loadMessages();
    if (!selected) return;
    const t = setInterval(loadMessages, 5000);
    return () => clearInterval(t);
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send() {
    if (!text.trim() || !selected || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toUserId: selected, text }),
      });
      if (res.ok) {
        setText("");
        await loadMessages();
      }
    } finally {
      setSending(false);
    }
  }

  const filtered = users.filter(
    (u) => u.name.includes(query) || u.email.toLowerCase().includes(query.toLowerCase()),
  );
  const current = users.find((u) => u.id === selected);

  return (
    <div className="grid gap-4 md:grid-cols-[300px_1fr]">
      {/* لیست کاربران */}
      <aside className="glass flex h-[75vh] flex-col rounded-3xl p-2">
        <div className="p-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی کاربر..."
            icon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="grid h-full place-items-center text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((u) => (
                <li key={u.id}>
                  <button
                    onClick={() => setSelected(u.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl p-3 text-right transition",
                      selected === u.id ? "bg-primary/12" : "hover:bg-primary/5",
                    )}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-white">
                      {u.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 truncate font-bold">
                        {u.name}
                        {u.vip && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground" dir="ltr">
                        {u.email}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* گفتگو */}
      <section className="glass flex h-[75vh] flex-col rounded-3xl p-4">
        {!current ? (
          <div className="grid h-full place-items-center text-muted-foreground">
            <MessageSquare className="h-8 w-8" /> یک کاربر را انتخاب کنید
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-border/60 pb-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary to-accent font-bold text-white">
                {current.name.charAt(0)}
              </span>
              <div>
                <p className="flex items-center gap-1 font-bold">
                  {current.name}
                  {current.vip && <Crown className="h-4 w-4 text-amber-500" />}
                </p>
                <p className="text-xs text-muted-foreground" dir="ltr">
                  {current.email}
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-auto py-4">
              {messages.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  هنوز پیامی رد و بدل نشده است.
                </p>
              )}
              {messages.map((m) => {
                const own = m.fromUserId === meId;
                return (
                  <div key={m.id} className={cn("flex", own ? "justify-start" : "justify-end")}>
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl p-3 text-sm leading-7",
                        own ? "bg-primary/12" : "bg-muted/60",
                      )}
                    >
                      <p className="mb-1 text-[11px] text-muted-foreground">{formatDate(m.createdAt)}</p>
                      {m.text}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="flex items-end gap-2 border-t border-border/60 pt-3">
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
              <button
                onClick={send}
                disabled={sending || !text.trim()}
                className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-l from-primary to-accent text-white disabled:opacity-50"
                aria-label="ارسال"
              >
                {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}