"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Tag, MessageSquare, Loader2, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ContactForm() {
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
      email: String(form.get("email") ?? ""),
      subject: String(form.get("subject") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ارسال ناموفق بود.");
      setSuccess(true);
      e.currentTarget.reset();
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
      <form onSubmit={onSubmit} className="space-y-4">
        <Input name="name" placeholder="نام شما" icon={<User className="h-5 w-5" />} required />
        <Input name="email" type="email" placeholder="ایمیل" icon={<Mail className="h-5 w-5" />} required dir="ltr" />
        <Input name="subject" placeholder="موضوع" icon={<Tag className="h-5 w-5" />} required />
        <div className="relative">
          <MessageSquare className="pointer-events-none absolute right-4 top-4 h-5 w-5 text-muted-foreground" />
          <textarea
            name="message"
            rows={5}
            required
            placeholder="پیام خود را بنویسید..."
            className="w-full rounded-2xl border border-border bg-card/60 p-4 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
            <Check className="h-4 w-4" /> پیام شما با موفقیت ارسال شد.
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "ارسال پیام"}
        </Button>
      </form>
    </motion.div>
  );
}