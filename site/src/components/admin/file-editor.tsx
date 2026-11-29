"use client";

import { useState } from "react";
import { Save, Loader2, Check, FileCode2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FileEntry = { path: string; content: string };

type Props = {
  type: "host" | "project";
  id: string;
  title: string;
  slug: string;
  html?: string;
  files?: FileEntry[];
};

export function AdminFileEditor({ type, id, title, slug, html, files }: Props) {
  const [items, setItems] = useState<FileEntry[]>(files ?? []);
  const [active, setActive] = useState(items[0]?.path ?? "");
  const [htmlValue, setHtmlValue] = useState(html ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = items.find((f) => f.path === active);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const body = type === "host" ? { html: htmlValue } : { files: items };
      const res = await fetch(`/api/admin/sites/${id}?type=${type}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "ذخیره ناموفق بود.");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا");
    } finally {
      setSaving(false);
    }
  }

  function updateContent(content: string) {
    setItems((prev) => prev.map((f) => (f.path === active ? { ...f, content } : f)));
  }

  const publicUrl = type === "host" ? `/host/${slug}` : `/b/${slug}`;

  return (
    <div className="glass overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 p-4">
        <div>
          <h1 className="text-lg font-bold">{title}</h1>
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

      {type === "project" && (
        <div className="flex gap-1 overflow-x-auto border-b border-border/60 p-2">
          {items.map((f) => (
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
        </div>
      )}

      <textarea
        value={type === "host" ? htmlValue : (current?.content ?? "")}
        onChange={(e) => (type === "host" ? setHtmlValue(e.target.value) : updateContent(e.target.value))}
        dir="ltr"
        spellCheck={false}
        rows={24}
        className="w-full resize-y bg-[#0b0d14] p-4 font-mono text-sm leading-6 text-white outline-none"
        placeholder="محتوا را ویرایش کنید..."
      />
    </div>
  );
}