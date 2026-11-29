"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, Loader2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      password: String(form.get("password") ?? ""),
      confirmPassword: String(form.get("confirmPassword") ?? ""),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ثبت‌نام ناموفق بود.");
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
      <h1 className="text-2xl font-black">ساخت حساب جدید</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        فقط چند ثانیه تا شروع یک تجربه متفاوت.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <Input
          name="name"
          placeholder="نام و نام خانوادگی"
          icon={<User className="h-5 w-5" />}
          required
          autoComplete="name"
        />
        <Input
          name="email"
          type="email"
          placeholder="ایمیل"
          icon={<Mail className="h-5 w-5" />}
          required
          autoComplete="email"
          dir="ltr"
        />
        <Input
          name="phone"
          placeholder="شماره موبایل (اختیاری)"
          icon={<Phone className="h-5 w-5" />}
          autoComplete="tel"
          dir="ltr"
        />
        <Input
          name="password"
          type="password"
          placeholder="رمز عبور (حداقل ۸ کاراکتر)"
          icon={<Lock className="h-5 w-5" />}
          required
          autoComplete="new-password"
          dir="ltr"
        />
        <Input
          name="confirmPassword"
          type="password"
          placeholder="تکرار رمز عبور"
          icon={<Lock className="h-5 w-5" />}
          required
          autoComplete="new-password"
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
            "ثبت‌نام"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        قبلاً حساب دارید؟{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          وارد شوید
        </Link>
      </p>
    </motion.div>
  );
}