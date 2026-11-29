"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Image as ImageIcon, AlignLeft, Loader2, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Props = {
  user: {
    name: string;
    email: string;
    phone: string | null;
    avatar: string | null;
    bio: string | null;
  };
};

export function ProfileForm({ user }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      bio: String(form.get("bio") ?? ""),
      avatar: String(form.get("avatar") ?? ""),
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ذخیره ناموفق بود.");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطای ناشناخته رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-4xl p-6 sm:p-8"
    >
      <h2 className="text-xl font-black">ویرایش پروفایل</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        اطلاعات خود را به‌روزرسانی کنید.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        <Input
          name="name"
          defaultValue={user.name}
          placeholder="نام و نام خانوادگی"
          icon={<User className="h-5 w-5" />}
          required
        />

        <div>
          <label className="mb-2 block text-sm text-muted-foreground">
            ایمیل (غیرقابل تغییر)
          </label>
          <div className="flex h-12 items-center rounded-2xl border border-border bg-muted/40 px-4 text-sm text-muted-foreground" dir="ltr">
            {user.email}
          </div>
        </div>

        <Input
          name="avatar"
          defaultValue={user.avatar ?? ""}
          placeholder="آدرس تصویر پروفایل (URL)"
          icon={<ImageIcon className="h-5 w-5" />}
          dir="ltr"
        />

        <div>
          <label className="mb-2 block text-sm text-muted-foreground">
            بیوگرافی
          </label>
          <div className="relative">
            <AlignLeft className="pointer-events-none absolute right-4 top-4 h-5 w-5 text-muted-foreground" />
            <textarea
              name="bio"
              defaultValue={user.bio ?? ""}
              rows={4}
              maxLength={280}
              placeholder="چند کلمه درباره خودتان بنویسید..."
              className="w-full rounded-2xl border border-border bg-card/60 p-4 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
            <Check className="h-4 w-4" /> پروفایل با موفقیت ذخیره شد.
          </div>
        )}

        <Button type="submit" size="lg" disabled={loading}>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "ذخیره تغییرات"
          )}
        </Button>
      </form>
    </motion.div>
  );
}