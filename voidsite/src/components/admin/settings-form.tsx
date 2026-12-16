"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { SpinnerIcon, CheckIcon, SettingsIcon, ServerIcon, HomeIcon, ShieldIcon } from "@/components/icons";
import { CopyIp } from "@/components/copy-ip";

type Settings = {
  server_ip: string;
  server_name: string;
  hero_title: string;
  hero_subtitle: string;
  motd: string;
  hero_bg_url: string;
  player_count_fallback: string;
  features_json: string;
  logo_url: string;
  favicon_url: string;
};

export function SettingsForm() {
  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setForm(d.settings);
        else setError(d.error ?? "خطا در دریافت تنظیمات.");
      })
      .catch(() => setError("ارتباط با سرور برقرار نشد."));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError("");
    setOkMsg("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ذخیره تنظیمات ناموفق بود.");
        return;
      }
      setOkMsg("تنظیمات ذخیره شد و در صفحه اصلی اعمال می‌شود.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <div className="glass grid h-[40vh] place-items-center rounded-3xl text-muted-foreground">
        {error || <SpinnerIcon className="h-7 w-7 animate-spin" />}
      </div>
    );
  }

  const set = (key: keyof Settings) => (value: string) => setForm({ ...form, [key]: value });

  return (
    <form onSubmit={submit} className="glass space-y-6 rounded-4xl p-6 sm:p-7">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <SettingsIcon className="h-5 w-5 text-primary" />
        تنظیمات سرور و محتوای صفحه اصلی (CMS)
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>آی‌پی سرور (نمایش به کاربران با دکمه کپی)</Label>
          <Input dir="ltr" value={form.server_ip} onChange={(e) => set("server_ip")(e.target.value)} placeholder="voidstarmc.spwn.ir:7717" />
        </div>
        <div>
          <Label>نام سرور</Label>
          <Input value={form.server_name} onChange={(e) => set("server_name")(e.target.value)} />
        </div>
        <div>
          <Label>تیتر اصلی صفحه (Hero)</Label>
          <Input value={form.hero_title} onChange={(e) => set("hero_title")(e.target.value)} />
        </div>
        <div>
          <Label>لینک تصویر پس‌زمینه قهرمان (اختیاری)</Label>
          <Input dir="ltr" value={form.hero_bg_url} onChange={(e) => set("hero_bg_url")(e.target.value)} placeholder="https://... (خالی = پس‌زمینه گرادیانی)" />
        </div>
        <div>
          <Label>متغیر جایگزین تعداد بازیکنان (اختیاری)</Label>
          <Input
            dir="ltr"
            inputMode="numeric"
            value={form.player_count_fallback}
            onChange={(e) => set("player_count_fallback")(e.target.value)}
            placeholder="خالی بگذارید تا عدد ساختگی نمایش داده نشود"
          />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            اگر API وضعیت سرور عدد زنده برنگرداند، این مقدار نمایش داده می‌شود. خالی یعنی بدون عدد فرضی.
          </p>
        </div>
        <div>
          <Label>پیام اطلاع‌رسانی بالای صفحه (اختیاری)</Label>
          <Input value={form.motd} onChange={(e) => set("motd")(e.target.value)} placeholder="مثلاً ایونت جمعه ساعت ۱۸ برگزار می‌شود" />
        </div>
        <div>
          <Label>آدرس لوگوی سایت (اختیاری)</Label>
          <Input dir="ltr" value={form.logo_url} onChange={(e) => set("logo_url")(e.target.value)} placeholder="/logo.svg یا https://..." />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            لوگو در نوبار، فوتر و فرم‌ها استفاده می‌شود. خالی = پیش‌فرض /logo.svg
          </p>
        </div>
        <div>
          <Label>آدرس فاویکن (آیکون تب مرورگر، اختیاری)</Label>
          <Input dir="ltr" value={form.favicon_url} onChange={(e) => set("favicon_url")(e.target.value)} placeholder="https://.../favicon.ico یا /favicon.ico" />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            برای تب مرورگر. فرمت‌های رایج: .ico، .png، .svg. خالی = بدون فاویکن سفارشی.
          </p>
        </div>
      </div>

      <div>
        <Label>زیرعنوان قهرمان صفحه</Label>
        <textarea
          value={form.hero_subtitle}
          onChange={(e) => set("hero_subtitle")(e.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-border bg-background/50 p-3 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <Label>ویژگی‌های صفحه اصلی (JSON)</Label>
        <textarea
          dir="ltr"
          value={form.features_json}
          onChange={(e) => set("features_json")(e.target.value)}
          rows={6}
          className="w-full rounded-2xl border border-border bg-background/50 p-3 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          قالب: آرایه‌ای از اشیاء با کلیدهای title و desc — مثلاً: [{"{ \"title\": \"...\", \"desc\": \"...\" }"}]
        </p>
      </div>

      <div className="rounded-2xl border border-border/60 bg-muted/30 p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold">
          <ServerIcon className="h-4 w-4 text-primary" />
          پیش‌نمایش آی‌پی برای کاربران
        </p>
        <CopyIp ip={form.server_ip || "voidstarmc.spwn.ir:7717"} />
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}
      {okMsg && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{okMsg}</p>}

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <CheckIcon className="h-5 w-5" />}
        ذخیره تنظیمات
      </Button>
    </form>
  );
}
