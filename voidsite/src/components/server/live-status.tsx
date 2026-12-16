"use client";

import { useEffect, useState } from "react";

type ServerStatus = {
  online: boolean;
  players: number;
  maxPlayers: number;
  version: string | null;
  latencyMs: number | null;
  checkedAt: string;
};

const initial: ServerStatus = { online: false, players: 0, maxPlayers: 0, version: null, latencyMs: null, checkedAt: "" };
const digits = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export function LiveServerStatus() {
  const [status, setStatus] = useState<ServerStatus>(initial);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const update = async () => {
      try {
        const response = await fetch("/api/minecraft/status", { cache: "no-store" });
        if (!response.ok) throw new Error("status unavailable");
        const data = await response.json() as ServerStatus;
        if (active) setStatus(data);
      } catch {
        if (active) setStatus((current) => ({ ...current, online: false, latencyMs: null }));
      } finally {
        if (active) setLoading(false);
      }
    };
    void update();
    const timer = window.setInterval(update, 15_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  return (
    <div className="glass mx-auto mt-7 grid max-w-2xl grid-cols-2 gap-3 rounded-2xl p-4 text-right sm:grid-cols-4">
      <div className="col-span-2 flex items-center gap-2 sm:col-span-4">
        <span className={`h-2.5 w-2.5 rounded-full ${status.online ? "animate-pulse bg-emerald-400" : loading ? "animate-pulse bg-amber-400" : "bg-red-400"}`} />
        <span className="text-sm font-bold">{loading ? "در حال بررسی سرور…" : status.online ? "سرور آنلاین است" : "سرور در دسترس نیست"}</span>
        <span className="mr-auto text-[11px] text-muted-foreground" dir="ltr">voidstarmc.spwn.ir:7717</span>
      </div>
      <div className="rounded-xl bg-background/50 p-3"><p className="text-xs text-muted-foreground">بازیکنان آنلاین</p><p className="mt-1 text-xl font-black tabular-nums">{status.online ? digits(status.players) : "—"}</p></div>
      <div className="rounded-xl bg-background/50 p-3"><p className="text-xs text-muted-foreground">ظرفیت</p><p className="mt-1 text-xl font-black tabular-nums">{status.online ? digits(status.maxPlayers) : "—"}</p></div>
      <div className="rounded-xl bg-background/50 p-3"><p className="text-xs text-muted-foreground">نسخه</p><p className="mt-1 truncate text-sm font-bold" dir="ltr">{status.version ?? "—"}</p></div>
      <div className="rounded-xl bg-background/50 p-3"><p className="text-xs text-muted-foreground">پینگ سایت تا سرور</p><p className="mt-1 text-xl font-black tabular-nums">{status.latencyMs === null ? "—" : `${digits(status.latencyMs)} ms`}</p></div>
      <p className="col-span-2 text-[10px] text-muted-foreground sm:col-span-4">بررسی خودکار هر ۱۵ ثانیه؛ زمان پینگ از محل اجرای بک‌اند سایت اندازه‌گیری می‌شود.</p>
    </div>
  );
}
