"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { LogoIcon, SpinnerIcon, CheckIcon } from "@/components/icons";

export function DevGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/dev/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "رمز عبور اشتباه است.");
        return;
      }
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass glow-primary rounded-4xl p-7 sm:p-8">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
          <LogoIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-black">بخش توسعه‌دهنده</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          برای دریافت سورس‌کد کامل سایت (فرانت‌اند و بک‌اند)، رمز دسترسی را وارد کنید.
        </p>
      </div>

      <div className="mt-7 space-y-4">
        <div>
          <Label htmlFor="dev-password">رمز عبور توسعه‌دهنده</Label>
          <Input
            id="dev-password"
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••••••"
            required
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <CheckIcon className="h-5 w-5" />}
          ورود و دریافت سورس‌کد
        </Button>
      </div>
    </form>
  );
}
