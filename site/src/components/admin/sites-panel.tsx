"use client";

import { useEffect, useState } from "react";
import { Ban, ShieldCheck, Trash2, RefreshCw, Loader2, ExternalLink, Globe, FolderGit2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";

type SiteRow = {
  id: string;
  slug: string;
  title: string;
  views: number;
  blocked: boolean;
  videoPending: boolean;
  createdAt: string;
  user?: { name: string; email: string } | null;
};

export function SitesPanel() {
  const [pages, setPages] = useState<SiteRow[]>([]);
  const [projects, setProjects] = useState<SiteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/sites");
    const data = await res.json().catch(() => ({}));
    setPages(data.pages ?? []);
    setProjects(data.projects ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function patch(type: "host" | "project", id: string, blocked: boolean) {
    setBusy(id);
    try {
      await fetch(`/api/admin/sites/${id}?type=${type}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocked }),
      });
      await load();
    } finally {
      setBusy(null);
    }
  }

  async function approve(type: "host" | "project", id: string) {
    setBusy(id);
    try {
      await fetch(`/api/admin/sites/${id}?type=${type}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoPending: false }),
      });
      await load();
    } finally {
      setBusy(null);
    }
  }

  async function remove(type: "host" | "project", id: string) {
    if (!window.confirm("این سایت برای همیشه حذف شود؟")) return;
    setBusy(id);
    try {
      await fetch(`/api/admin/sites/${id}?type=${type}`, { method: "DELETE" });
      await load();
    } finally {
      setBusy(null);
    }
  }

  function row(type: "host" | "project", s: SiteRow) {
    const href = type === "host" ? `/host/${s.slug}` : `/b/${s.slug}`;
    return (
      <div key={s.id} className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-bold">
              {type === "host" ? <Globe className="h-4 w-4 text-primary" /> : <FolderGit2 className="h-4 w-4 text-primary" />}
              <span className="truncate">{s.title}</span>
              {s.blocked && (
                <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] text-red-500">
                  مسدود
                </span>
              )}
            <a href={`/admin/files/${type}/${s.id}`}>
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" /> ویرایش
              </Button>
            </a>
            {s.videoPending && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-500">
                  در انتظار تایید ویدیو
                </span>
              )}
            </p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {s.slug} · {s.user?.name ?? "کاربر"} · {s.views} بازدید · {formatDate(s.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={href} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
            <Button
              variant="outline"
              size="sm"
              disabled={busy === s.id}
              onClick={() => patch(type, s.id, !s.blocked)}
            >
              {s.blocked ? <ShieldCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
              {s.blocked ? "رفع مسدودی" : "مسدود"}
            </Button>
            {s.videoPending && (
              <Button
                variant="primary"
                size="sm"
                disabled={busy === s.id}
                onClick={() => approve(type, s.id)}
              >
                <ShieldCheck className="h-4 w-4" /> تایید ویدیو
              </Button>
            )}
            <Button
              variant="destructive"
              size="sm"
              disabled={busy === s.id}
              onClick={() => remove(type, s.id)}
            >
              <Trash2 className="h-4 w-4" /> حذف
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">سایت‌ها</h2>
        <Button variant="outline" size="sm" onClick={load}>
          <RefreshCw className="h-4 w-4" /> بروزرسانی
        </Button>
      </div>

      {loading ? (
        <div className="glass grid place-items-center rounded-3xl p-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <>
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">
              صفحات میزبانی‌شده ({pages.length})
            </h3>
            {pages.length === 0 ? (
              <p className="glass rounded-2xl p-4 text-center text-sm text-muted-foreground">موردی نیست.</p>
            ) : (
              pages.map((s) => row("host", s))
            )}
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">
              پروژه‌های حرفه‌ای ({projects.length})
            </h3>
            {projects.length === 0 ? (
              <p className="glass rounded-2xl p-4 text-center text-sm text-muted-foreground">موردی نیست.</p>
            ) : (
              projects.map((s) => row("project", s))
            )}
          </section>
        </>
      )}
    </div>
  );
}