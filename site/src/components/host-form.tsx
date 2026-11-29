"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Type,
  Code2,
  Loader2,
  Rocket,
  Copy,
  Check,
  ExternalLink,
  Globe,
  Crown,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Result = { url: string; path: string; slug: string; vipUrl?: string | null };

const sample = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>سلام دنیا</title>
  <style>
    body{margin:0;height:100vh;display:grid;place-items:center;
      font-family:system-ui;background:linear-gradient(135deg,#7c3aed,#db2777,#f59e0b);
      color:#fff;text-align:center}
    h1{font-size:3rem;margin:0 0 .5rem}
    p{opacity:.9}
  </style>
</head>
<body>
  <div>
    <h1>سلام دنیا! 👋</h1>
    <p>این صفحه با میزبانی رایگان آرمان وب منتشر شده است.</p>
  </div>
</body>
</html>`;

export function HostForm() {
  const [html, setHtml] = useState(sample);
  const [title, setTitle] = useState("صفحه نمونه من");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const [vip, setVip] = useState(false);
  const [customSlug, setCustomSlug] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setVip(Boolean(d?.user?.vip)))
      .catch(() => setVip(false));
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/host", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, html, customSlug: vip ? customSlug : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "انتشار ناموفق بود.");
      setResult({ url: data.url, path: data.path, slug: data.slug, vipUrl: data.vipUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطای ناشناخته رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!result) return;
    await navigator.clipboard.writeText(result.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* فرم */}
      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass rounded-4xl p-6 sm:p-8"
      >
        <h2 className="flex items-center gap-2 text-xl font-black">
          <Code2 className="h-5 w-5 text-primary" /> کد HTML خود را وارد کنید
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          کد را بنویسید یا آپلود کنید؛ ما روی سرور اجرا و منتشرش می‌کنیم.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان صفحه"
            icon={<Type className="h-5 w-5" />}
            required
          />

          <div>
            <label className="mb-2 block text-sm text-muted-foreground">
              کد HTML
            </label>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              rows={14}
              dir="ltr"
              spellCheck={false}
              className="w-full rounded-2xl border border-border bg-card/60 p-4 font-mono text-xs leading-6 text-foreground transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              placeholder="<!doctype html>..."
            />
          </div>

          {vip && (
            <div>
              <label className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
                <Crown className="h-4 w-4 text-amber-500" /> لینک سفارشی VIP
              </label>
              <div className="flex items-center gap-2">
                <span dir="ltr" className="text-sm text-muted-foreground">/vip/</span>
                <Input
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder="my-site"
                  dir="ltr"
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                هر نامی که دوست دارید (۳ تا ۳۰ کاراکتر انگلیسی/عدد/خط تیره).
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Rocket className="h-5 w-5" /> انتشار و ساخت لینک
              </>
            )}
          </Button>
        </div>

        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4"
          >
            <p className="flex items-center gap-2 text-sm font-bold text-emerald-500">
              <Check className="h-4 w-4" /> صفحه شما با موفقیت منتشر شد!
            </p>
            <div className="mt-3 flex items-center gap-2">
              <input
                readOnly
                value={result.url}
                dir="ltr"
                className="h-11 flex-1 rounded-xl border border-border bg-card/70 px-3 text-xs text-foreground"
              />
              <button
                type="button"
                onClick={copyLink}
                className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-white transition hover:scale-105"
                aria-label="کپی لینک"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              <a
                href={result.url}
                target="_blank"
                rel="noreferrer"
                className="grid h-11 w-11 place-items-center rounded-xl bg-muted text-foreground transition hover:scale-105"
                aria-label="باز کردن"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            {result.vipUrl && (
              <a
                href={result.vipUrl}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-500"
              >
                <Crown className="h-3.5 w-3.5" /> {result.vipUrl}
              </a>
            )}
          </motion.div>
        )}
      </motion.form>

      {/* پیش‌نمایش زنده */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass rounded-4xl p-6 sm:p-8"
      >
        <h2 className="flex items-center gap-2 text-xl font-black">
          <Globe className="h-5 w-5 text-primary" /> پیش‌نمایش زنده
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          نتیجه کد شما همان‌طور که منتشر خواهد شد.
        </p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white">
          <iframe
            title="پیش‌نمایش"
            srcDoc={html}
            sandbox="allow-scripts allow-forms allow-modals"
            className="h-[420px] w-full"
          />
        </div>
      </motion.div>
    </div>
  );
}