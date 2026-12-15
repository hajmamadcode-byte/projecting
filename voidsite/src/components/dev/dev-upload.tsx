"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { LogoIcon, SpinnerIcon, UploadIcon, CheckIcon } from "@/components/icons";

export type DevCurrentFile = { name: string; size: number; uploadedAt: string } | null;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes.toLocaleString("fa-IR")} بایت`;
  if (bytes < 1024 * 1024)
    return `${(bytes / 1024).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} مگابایت`;
}

export function DevUploadPanel({ current }: { current: DevCurrentFile }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!file) {
      setError("ابتدا یک فایل ZIP انتخاب کنید.");
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/dev/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "آپلود انجام نشد. دوباره تلاش کنید.");
        return;
      }
      setSuccess("سورس‌کد با موفقیت آپلود شد.");
      setFile(null);
      setInputKey((k) => k + 1);
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass glow-primary rounded-4xl p-7 sm:p-8">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
          <LogoIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-black">آپلود سورس‌کد وید استار</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          فایل ZIP کامل سورس اصلاح‌شده سایت را انتخاب و آپلود کنید. آپلود جدید جایگزین فایل فعلی
          روی سرور می‌شود.
        </p>
      </div>

      {current && (
        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-right text-[13px] leading-6">
          <span className="text-muted-foreground">فایل فعلی روی سرور: </span>
          <span dir="ltr" className="font-medium">
            {current.name}
          </span>
          <span className="text-muted-foreground">
            {" "}
            — {formatSize(current.size)} —{" "}
            {new Date(current.uploadedAt).toLocaleString("fa-IR", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="dev-file">فایل ZIP سورس‌کد</Label>
          <Input
            key={inputKey}
            id="dev-file"
            type="file"
            accept=".zip,application/zip"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <p className="mt-2 text-[11px] text-muted-foreground">
            فقط فایل ZIP • حداکثر حجم مجاز ۱۰ مگابایت
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </p>
        )}
        {success && (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
            <CheckIcon className="h-4 w-4 shrink-0" />
            {success}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <SpinnerIcon className="h-5 w-5 animate-spin" />
          ) : (
            <UploadIcon className="h-5 w-5" />
          )}
          آپلود سورس‌کد
        </Button>
      </form>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        پس از آپلود، به ما اطلاع دهید تا سورس جدید جایگزین شود.
      </p>
    </div>
  );
}
