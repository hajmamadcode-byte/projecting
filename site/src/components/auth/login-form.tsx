"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AtSign, Lock, Loader2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      identifier: String(form.get("identifier") ?? ""),
      password: String(form.get("password") ?? ""),
    };

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ورود ناموفق بود.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطای ناشناخته رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass w-full max-w-md rounded-4xl p-7 shadow-2xl shadow-primary/10 sm:p-9"
    >
      <h1 className="text-2xl font-black">خوش برگشتید 👋</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        برای ادامه وارد حساب خود شوید.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <Input
          name="identifier"
          placeholder="ایمیل یا شماره موبایل"
          icon={<AtSign className="h-5 w-5" />}
          required
          autoComplete="username"
          dir="ltr"
        />
        <Input
          name="password"
          type="password"
          placeholder="رمز عبور"
          icon={<Lock className="h-5 w-5" />}
          required
          autoComplete="current-password"
          dir="ltr"
        />

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "ورود"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        حساب ندارید؟{" "}
        <Link href="/register" className="font-bold text-primary hover:underline">
          ثبت‌نام کنید
        </Link>
      </p>

      <div className="mt-5 rounded-xl bg-primary/5 px-4 py-3 text-center text-xs text-muted-foreground">
        حساب نمونه: <span dir="ltr">admin@arman.web</span> / رمز:{" "}
        <span dir="ltr">Admin12345</span>
      </div>
    </motion.div>
  );
}