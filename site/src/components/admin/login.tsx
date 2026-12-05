"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, Lock, Mail, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function AdminLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const identifier = String(form.get("identifier") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ورود ناموفق");
      // بررسی نقش ادمین سمت سرور در لود بعدی
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ایمیل/شماره یا رمز عبور اشتباه است.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-sm rounded-4xl p-8"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white">
          <Shield className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-center text-xl font-black">پنل مدیریت</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          ورود با حساب کاربری دارای نقش مدیریت
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Input
            name="identifier"
            placeholder="ایمیل یا شماره موبایل"
            icon={<Mail className="h-5 w-5" />}
            required
            dir="auto"
            autoFocus
          />
          <Input
            name="password"
            type="password"
            placeholder="رمز عبور"
            icon={<Lock className="h-5 w-5" />}
            required
            dir="ltr"
          />
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "ورود به پنل"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          اگر نقش حساب شما «مدیریت» نیست، دسترسی به این صفحه شما نیست.
        </p>
        <Link
          href="/dashboard"
          className="block text-center text-sm text-primary underline underline-offset-4 hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4 inline" /> بازگشت به داشبورد
        </Link>
      </motion.div>
    </div>
  );
}
