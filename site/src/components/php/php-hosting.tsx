"use client";

import { useMemo, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Play,
  Rocket,
  Loader2,
  FileCode2,
  Copy,
  Check,
  ExternalLink,
  Terminal,
  Info,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { runPhp, type PhpFile } from "@/lib/php-runtime";
import CodeEditor from "@/components/builder/editor";

const DEFAULT_FILES: PhpFile[] = [
  {
    path: "index.php",
    content: `<?php
$name = "دنیا";
echo "<h1>سلام $name! 👋</h1>";
echo "<p>این پروژه PHP در مرورگر شما اجرا می‌شود.</p>";
`,
  },
];

type Tool = "info" | "version" | "extensions";

const TOOL_SCRIPTS: Record<Tool, string> = {
  info: "<?php phpinfo();",
  version: "<?php echo 'PHP ' . PHP_VERSION . ' (Zend ' . phpversion('zend') . ')';",
  extensions: "<?php echo implode(', ', get_loaded_extensions());",
};

export function PhpHosting() {
  const [name, setName] = useState("پروژه PHP من");
  const [files, setFiles] = useState<PhpFile[]>(DEFAULT_FILES);
  const [active, setActive] = useState("index.php");
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ url: string; vipUrl?: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeFile = files.find((f) => f.path === active) ?? files[0];
  const hasPhp = useMemo(() => files.some((f) => /\.php$/i.test(f.path)), [files]);

  function updateContent(content: string) {
    setFiles((prev) => prev.map((f) => (f.path === activeFile.path ? { ...f, content } : f)));
  }

  function addFile() {
    const p = window.prompt("نام فایل (مثلاً index.php یا lib/db.php):");
    if (!p) return;
    const clean = p.trim().replace(/^\/+/, "");
    if (files.some((f) => f.path === clean)) return alert("فایلی با این نام وجود دارد.");
    setFiles((prev) => [...prev, { path: clean, content: "<?php\n" }]);
    setActive(clean);
  }

  function deleteFile(path: string) {
    if (files.length <= 1) return alert("حداقل یک فایل باید باقی بماند.");
    if (!confirm(`«${path}» حذف شود؟`)) return;
    const next = files.filter((f) => f.path !== path);
    setFiles(next);
    if (active === path) setActive(next[0].path);
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []);
    if (!list.length) return;
    const entries = await Promise.all(
      list.map(async (file) => ({ path: file.name.replace(/^\/+/, ""), content: await file.text() })),
    );
    setFiles((prev) => {
      const map = new Map(prev.map((f) => [f.path, f]));
      entries.forEach((en) => map.set(en.path, en));
      return Array.from(map.values());
    });
    if (entries[0]) setActive(entries[0].path);
    e.target.value = "";
  }

  async function run(entry?: string) {
    if (running) return;
    setRunning(true);
    setError(null);
    try {
      const script = entry ?? activeFile.path;
      const res = await runPhp(files, script);
      setOutput(res.text);
      if (res.errors.trim()) setError(res.errors.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }

  async function runTool(tool: Tool) {
    if (running) return;
    setRunning(true);
    setError(null);
    try {
      const res = await runPhp([{ path: "__tool.php", content: TOOL_SCRIPTS[tool] }], "__tool.php");
      setOutput(res.text);
      if (res.errors.trim()) setError(res.errors.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }

  async function publish() {
    if (publishing) return;
    setPublishing(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, files }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "انتشار ناموفق بود.");
      setResult({ url: data.url, vipUrl: data.vipUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطای ناشناخته رخ داد.");
    } finally {
      setPublishing(false);
    }
  }

  async function copyLink() {
    if (!result) return;
    await navigator.clipboard.writeText(result.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      {/* نوار ابزار */}
      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-3">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 max-w-[220px] text-sm"
          placeholder="نام پروژه"
        />
        <input ref={fileRef} type="file" multiple className="hidden" onChange={onUpload} accept=".php,.html,.css,.js,.json,.txt" />
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <Plus className="h-4 w-4" /> آپلود فایل
        </Button>
        <Button variant="outline" size="sm" onClick={addFile}>
          <FileCode2 className="h-4 w-4" /> فایل جدید
        </Button>
        <Button size="sm" onClick={() => run()} disabled={running || !hasPhp}>
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          اجرا
        </Button>
        <Button size="sm" onClick={publish} disabled={publishing}>
          {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
          انتشار
        </Button>
      </div>

      {error && <div className="rounded-2xl bg-red-500/15 px-4 py-2 text-sm text-red-300" dir="ltr">{error}</div>}
      {result && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-300">
          <Check className="h-4 w-4" />
          <span className="text-sm">منتشر شد:</span>
          <input readOnly value={result.url} dir="ltr" className="h-8 flex-1 rounded-lg bg-black/30 px-2 text-xs text-white" />
          <button onClick={copyLink} className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
          <a href={result.url} target="_blank" rel="noreferrer" className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">
            <ExternalLink className="h-4 w-4" />
          </a>
          {result.vipUrl && (
            <a href={result.vipUrl} target="_blank" rel="noreferrer" dir="ltr" className="rounded-lg bg-amber-500/20 px-2 py-1 text-xs font-bold text-amber-300">
              {result.vipUrl}
            </a>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        {/* فایل‌ها */}
        <div className="glass rounded-2xl p-2">
          <div className="mb-1 px-2 py-1 text-xs font-bold uppercase text-muted-foreground">فایل‌ها</div>
          <ul className="space-y-0.5">
            {files.map((f) => (
              <li key={f.path} className={cn("group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm", activeFile.path === f.path ? "bg-primary/20 text-white" : "text-white/70 hover:bg-white/5")}>
                <button onClick={() => setActive(f.path)} className="flex flex-1 items-center gap-2 truncate text-right">
                  <FileCode2 className="h-4 w-4 shrink-0 text-primary/80" />
                  <span className="truncate" dir="ltr">{f.path}</span>
                </button>
                <button onClick={() => deleteFile(f.path)} className="opacity-0 group-hover:opacity-100 hover:text-red-400" title="حذف">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* ویرایشگر */}
        <div className="glass overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-2 text-sm font-bold">
            <span dir="ltr">{activeFile.path}</span>
            <span className="text-xs font-normal text-muted-foreground">PHP</span>
          </div>
          <CodeEditor value={activeFile.content} path={activeFile.path} onChange={updateContent} />
        </div>
      </div>

      {/* ابزارهای PHP */}
      <div className="glass rounded-2xl p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold">
          <Terminal className="h-4 w-4 text-primary" /> ابزارهای PHP
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => runTool("info")} disabled={running}>
            <Info className="h-4 w-4" /> phpinfo
          </Button>
          <Button variant="outline" size="sm" onClick={() => runTool("version")} disabled={running}>
            <RefreshCw className="h-4 w-4" /> نسخه PHP
          </Button>
          <Button variant="outline" size="sm" onClick={() => runTool("extensions")} disabled={running}>
            <Terminal className="h-4 w-4" /> افزونه‌ها
          </Button>
        </div>
      </div>

      {/* پیش‌نمایش */}
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 text-sm font-bold">
          <Play className="h-4 w-4 text-primary" /> خروجی
        </div>
        <iframe
          title="php-output"
          sandbox="allow-scripts"
          srcDoc={output ?? (running ? "<p style='font-family:system-ui;padding:2rem'>در حال اجرا…</p>" : "<p style='font-family:system-ui;padding:2rem'>برای دیدن خروجی دکمه اجرا را بزنید.</p>")}
          className="h-[45vh] w-full bg-white"
        />
      </div>
    </div>
  );
}