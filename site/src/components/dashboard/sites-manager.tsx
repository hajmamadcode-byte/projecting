"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ExternalLink, Eye, FileCode2, FolderGit2, Loader2, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";

type PageItem = { slug: string; title: string; views: number; createdAt: string };
type ProjectItem = { slug: string; name: string; views: number; createdAt: string };

export function SitesManager({
  pages,
  projects,
}: {
  pages: PageItem[];
  projects: ProjectItem[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(kind: "host" | "build", slug: string) {
    if (!confirm("این مورد حذف شود؟")) return;
    setBusy(kind + slug);
    try {
      const res = await fetch(`/api/${kind}/${slug}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "حذف ناموفق بود.");
      }
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا");
    } finally {
      setBusy(null);
    }
  }

  if (pages.length === 0 && projects.length === 0) {
    return (
      <div className="glass rounded-3xl p-10 text-center text-muted-foreground">
        هنوز چیزی نساخته‌اید. از بخش «ساخت سایت» شروع کنید.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {projects.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <FolderGit2 className="h-5 w-5 text-primary" /> پروژه‌های حرفه‌ای
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {projects.map((p) => (
              <div key={p.slug} className="glass flex items-center gap-3 rounded-2xl p-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/12 text-primary">
                  <FolderGit2 className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{p.name}</p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Eye className="h-3 w-3" /> {p.views} بازدید · {formatDate(p.createdAt)}
                  </p>
                </div>
                <a href={`/dashboard/sites/edit/project/${p.slug}`} className="grid h-9 w-9 place-items-center rounded-lg bg-muted hover:text-primary" title="ویرایش">
                  <Pencil className="h-4 w-4" />
                </a>
                <a href={`/b/${p.slug}`} target="_blank" rel="noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-muted hover:text-primary" title="باز کردن">
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  onClick={() => remove("build", p.slug)}
                  disabled={busy === "build" + p.slug}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-red-500 hover:bg-red-500/10"
                  title="حذف"
                >
                  {busy === "build" + p.slug ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {pages.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <FileCode2 className="h-5 w-5 text-primary" /> صفحات ساده (HTML)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {pages.map((p) => (
              <div key={p.slug} className="glass flex items-center gap-3 rounded-2xl p-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent">
                  <FileCode2 className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{p.title}</p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Eye className="h-3 w-3" /> {p.views} بازدید · {formatDate(p.createdAt)}
                  </p>
                </div>
                <a href={`/dashboard/sites/edit/host/${p.slug}`} className="grid h-9 w-9 place-items-center rounded-lg bg-muted hover:text-primary" title="ویرایش">
                  <Pencil className="h-4 w-4" />
                </a>
                <a href={`/host/${p.slug}`} target="_blank" rel="noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-muted hover:text-primary" title="باز کردن">
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  onClick={() => remove("host", p.slug)}
                  disabled={busy === "host" + p.slug}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-red-500 hover:bg-red-500/10"
                  title="حذف"
                >
                  {busy === "host" + p.slug ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}