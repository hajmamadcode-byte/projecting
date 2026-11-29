"use client";

import { useEffect, useState } from "react";
import { Ban, ShieldCheck, AlertTriangle, Loader2, RefreshCw, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  vip: boolean;
  banned: boolean;
  warning: string | null;
  createdAt: string;
  _count: { pages: number; projects: number; tickets: number };
};

export function UsersPanel() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    const data = await res.json().catch(() => ({}));
    setUsers(data.users ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function patch(id: string, body: unknown) {
    setBusy(id);
    try {
      await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      await load();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">کاربران ({users.length})</h2>
        <Button variant="outline" size="sm" onClick={load}>
          <RefreshCw className="h-4 w-4" /> بروزرسانی
        </Button>
      </div>

      {loading ? (
        <div className="glass grid place-items-center rounded-3xl p-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="glass rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-bold">
                    {u.name}
                    {u.role === "admin" && (
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] text-primary">
                        مدیر
                      </span>
                    )}
                    {u.vip && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-500">
                        VIP
                      </span>
                    )}
                    {u.banned && (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] text-red-500">
                        مسدود
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground" dir="ltr">
                    {u.email}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    سایت: {u._count.pages} · پروژه: {u._count.projects} · تیکت: {u._count.tickets} ·{" "}
                    {formatDate(u.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={u.vip ? "gold" : "outline"}
                    size="sm"
                    disabled={busy === u.id || u.role === "admin"}
                    onClick={() => patch(u.id, { vip: !u.vip })}
                  >
                    <Crown className="h-4 w-4" />
                    {u.vip ? "حذف VIP" : "VIP"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy === u.id}
                    onClick={() =>
                      patch(u.id, {
                        warning: u.warning
                          ? null
                          : window.prompt("متن اخطار برای این کاربر:", "لطفاً قوانین سایت را رعایت کنید.") ??
                            "",
                      })
                    }
                  >
                    <AlertTriangle className="h-4 w-4" />
                    {u.warning ? "حذف اخطار" : "اخطار"}
                  </Button>
                  <Button
                    variant={u.banned ? "primary" : "destructive"}
                    size="sm"
                    disabled={busy === u.id || u.role === "admin"}
                    onClick={() => {
                      if (u.role === "admin") return;
                      if (!u.banned && !window.confirm("این کاربر بن شود؟")) return;
                      patch(u.id, { banned: !u.banned });
                    }}
                  >
                    {u.banned ? <ShieldCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    {u.banned ? "رفع بن" : "بن"}
                  </Button>
                </div>
              </div>
              {u.warning && (
                <p
                  className={cn(
                    "mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-600",
                  )}
                >
                  اخطار فعال: {u.warning}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}