"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Loader2, Trash2, MessageSquare, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type Msg = {
  id: string;
  text: string;
  createdAt: string;
  from: { name: string; email: string };
  to: { name: string; email: string };
};

export function MessagesPanel() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/messages");
    const data = await res.json().catch(() => ({}));
    setMessages(data.messages ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!window.confirm("این پیام حذف شود؟")) return;
    setBusy(id);
    try {
      await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
      await load();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">پیام‌های پیام‌رسان ({messages.length})</h2>
        <Button variant="outline" size="sm" onClick={load}>
          <RefreshCw className="h-4 w-4" /> بروزرسانی
        </Button>
      </div>

      {loading ? (
        <div className="glass grid place-items-center rounded-3xl p-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : messages.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-muted-foreground">پیامی وجود ندارد.</p>
      ) : (
        <div className="space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="glass rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" />
                  {m.from.name}
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {m.to.name}
                </span>
                <span>{formatDate(m.createdAt)}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{m.text}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground" dir="ltr">
                  {m.from.email} → {m.to.email}
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={busy === m.id}
                  onClick={() => remove(m.id)}
                >
                  <Trash2 className="h-4 w-4" /> حذف
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}