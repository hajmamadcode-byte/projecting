"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, Check, ExternalLink, FileCode2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FileEntry = { path: string; content: string };

type Props = { type: "host" | "project"; slug: string; vip?: boolean };

export function SiteEditor({ type, slug, vip = false }: Props) {
  const api = type === "host" ? "host" : "build";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [html, setHtml] = useState("");
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [active, setActive] = useState("");
  const [customDomain, setCustomDomain] = useState("");

  useEffect(() => {
    fetch(`/api/${api}/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setTitle(d.title ?? d.name ?? "");
        setCustomDomain(d.customDomain ?? "");
        if (type === "host") setHtml(d.html ?? "");
        else {
          setFiles(d.files ?? []);
          setActive(d.files?.[0]?.path ?? "");
        }
        setLoading(false);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "خطا");
        setLoading(false);
      });
  }, [api, slug, type]);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const body =
        type === "host"
          ? { html, customDomain }
          : { name: title, files, customDomain };
      const res = await fetch(`/api/${api}/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "ذخیره ناموفق بود.");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setSaving(false);
    }
  }

  function updateContent(content: string) {
    setFiles((prev) => prev.map((f) => (f.path === active ? { ...f, content } : f)));
  }

  function addFile() {
    const p = window.prompt("نام فایل (مثل style.css):");
    if (!p) return;
    const clean = p.trim().replace(/^\/+/, "");
    if (files.some((f) => f.path === clean)) return alert("این فایل وجود دارد.");
    setFiles((prev) => [...prev, { path: clean, content: "" }]);
    setActive(clean);
  }

  function removeFile(path: string) {
    if (files.length <= 1) return alert("حداقل یک فایل باید بماند.");
    if (!confirm(`«${path}» حذف شود؟`)) return;
    const next = files.filter((f) => f.path !== path);
    setFiles(next);
    if (active === path) setActive(next[0].path);
  }

  const current = files.find((f) => f.path === active);
  const publicUrl = type === "host" ? `/host/${slug}` : `/b/${slug}`;

  if (loading) {
    return (
      <div className="glass grid place-items-center rounded-3xl p-10 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 p-4">
        <div className="min-w-0">
          {type === "project" ? (
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 max-w-xs" />
          ) : (
            <h1 className="truncate text-lg font-bold">{title}</h1>
          )}
          <p className="text-xs text-muted-foreground" dir="ltr">
            {publicUrl}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a href={publicUrl} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4" /> مشاهده
            </Button>
          </a>
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            ذخیره
          </Button>
        </div>
      </div>

      {error && <div className="bg-red-500/10 px-4 py-2 text-sm text-red-500">{error}</div>}

      {vip && (
        <div className="border-b border-border/60 p-4">
          <label className="mb-1 block text-sm font-bold">دامنه اختصاصی</label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="myapp.example.com"
              dir="ltr"
              className="h-9 max-w-xs"
            />
            <span className="text-xs text-muted-foreground">
              بدون http و بدون مسیر. برای اتصال، دامنه را در Vercel اضافه و DNS را هدایت کنید.
            </span>
          </div>
        </div>
      )}

      {type === "project" && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-border/60 p-2">
          {files.map((f) => (
            <button
              key={f.path}
              onClick={() => setActive(f.path)}
              className={cn(
                "flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs",
                active === f.path ? "bg-primary/12 text-primary" : "text-muted-foreground hover:bg-primary/5",
              )}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span dir="ltr">{f.path}</span>
            </button>
          ))}
          <button onClick={addFile} className="grid h-7 w-7 place-items-center rounded-lg bg-muted hover:text-primary" title="فایل جدید">
            <Plus className="h-4 w-4" />
          </button>
          {current && files.length > 1 && (
            <button onClick={() => removeFile(active)} className="grid h-7 w-7 place-items-center rounded-lg bg-muted text-red-500 hover:bg-red-500/10" title="حذف فایل">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {type === "host" ? (
        <div className="grid lg:grid-cols-2">
          <textarea
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            dir="ltr"
            spellCheck={false}
            rows={22}
            className="w-full resize-y bg-[#0b0d14] p-4 font-mono text-sm leading-6 text-white outline-none"
          />
          <iframe
            title="پیش‌نمایش"
            srcDoc={html}
            sandbox="allow-scripts allow-forms allow-modals"
            className="h-[420px] w-full bg-white"
          />
        </div>
      ) : (
        <textarea
          value={current?.content ?? ""}
          onChange={(e) => updateContent(e.target.value)}
          dir="ltr"
          spellCheck={false}
          rows={22}
          className="w-full resize-y bg-[#0b0d14] p-4 font-mono text-sm leading-6 text-white outline-none"
        />
      )}
    </div>
  );
}