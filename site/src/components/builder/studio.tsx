"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Pencil,
  FileCode2,
  Rocket,
  Copy,
  Check,
  ExternalLink,
  Eye,
  Search,
  Files,
  LayoutTemplate,
  Loader2,
  X,
  ChevronDown,
  ChevronLeft,
  Folder,
  FolderOpen,
  Upload,
  FolderPlus,
  FilePlus,
  Command,
  Play,
  Terminal,
  Trash,
  Download,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { findPhpEntry, runPhp } from "@/lib/php-runtime";
import CodeEditor from "./editor";

type FileEntry = { path: string; content: string };
type Node = { name: string; path: string; type: "file" | "folder"; children?: Node[] };

const DEFAULT_FILES: FileEntry[] = [
  {
    path: "index.html",
    content: `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>پروژه من</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="card">
    <h1>سلام دنیا! 👋</h1>
    <p>این یک پروژه حرفه‌ای چندفایلی است.</p>
    <button id="btn">کلیک کن</button>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
  },
  {
    path: "style.css",
    content: `body{margin:0;height:100vh;display:grid;place-items:center;font-family:system-ui;background:linear-gradient(135deg,#7c3aed,#db2777,#f59e0b);color:#fff}
.card{background:rgba(0,0,0,.25);backdrop-filter:blur(10px);padding:2rem 3rem;border-radius:1.5rem;text-align:center}
button{margin-top:1rem;padding:.6rem 1.5rem;border:0;border-radius:999px;background:#fff;color:#7c3aed;font-weight:700;cursor:pointer}`,
  },
  {
    path: "script.js",
    content: `document.getElementById('btn').addEventListener('click', () => {
  alert('سلام از آرمان وب!');
});`,
  },
];

type Template = { name: string; icon: string; files: FileEntry[] };
const TEMPLATES: Template[] = [
  {
    name: "HTML5 پایه",
    icon: "🌐",
    files: [
      {
        path: "index.html",
        content: `<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>صفحه جدید</title>\n</head>\n<body>\n  <h1>سلام</h1>\n</body>\n</html>`,
      },
    ],
  },
  {
    name: "React (CDN)",
    icon: "⚛️",
    files: [
      {
        path: "index.html",
        content: `<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>React</title>\n  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>\n  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>\n  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="text/babel">\n    function App(){ return <h1>سلام از React!</h1>; }\n    ReactDOM.createRoot(document.getElementById('root')).render(<App/>);\n  </script>\n</body>\n</html>`,
      },
    ],
  },
  {
    name: "Node.js سرور",
    icon: "🟢",
    files: [
      {
        path: "server.js",
        content: `const http = require('http');\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8'});\n  res.end('سلام از سرور Node.js');\n});\nserver.listen(3000, () => console.log('روی پورت 3000'));\n`,
      },
    ],
  },
  {
    name: "Python",
    icon: "🐍",
    files: [{ path: "main.py", content: `print("سلام دنیا!")\n\nfor i in range(5):\n    print(i)\n` }],
  },
  {
    name: "PHP",
    icon: "🐘",
    files: [
      {
        path: "index.php",
        content: `<?php\n$name = "دنیا";\necho "سلام $name!";\n?>\n`,
      },
    ],
  },
];

/** ساخت درخت پوشه‌ها از مسیر فایل‌ها */
function buildTree(files: FileEntry[]): Node[] {
  const root: Node[] = [];
  for (const f of files) {
    const parts = f.path.split("/").filter(Boolean);
    let level = root;
    parts.forEach((part, i) => {
      const isFile = i === parts.length - 1;
      const path = parts.slice(0, i + 1).join("/");
      let node = level.find((n) => n.name === part && n.type === (isFile ? "file" : "folder"));
      if (!node) {
        node = { name: part, path, type: isFile ? "file" : "folder", children: isFile ? undefined : [] };
        level.push(node);
      }
      if (!isFile) level = node.children!;
    });
  }
  const sort = (nodes: Node[]) => {
    nodes.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1));
    nodes.forEach((n) => n.children && sort(n.children));
  };
  sort(root);
  return root;
}

/** درون‌خطی‌کردن CSS/JS برای پیش‌نمایش */
function composePreview(files: FileEntry[]): string {
  const get = (p: string) => files.find((f) => f.path === p)?.content ?? "";
  let html = get("index.html") || files.find((f) => /\.html?$/i.test(f.path))?.content || "";
  if (!html) return "<p style='font-family:system-ui;padding:2rem'>فایل html بسازید.</p>";
  html = html.replace(/<link[^>]*href=["']([^"']+)["'][^>]*>/gi, (m, href) => {
    const css = get(href.replace(/^\.?\//, ""));
    return css ? `<style>${css}</style>` : m;
  });
  html = html.replace(/<script[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (m, src) => {
    const js = get(src.replace(/^\.?\//, ""));
    return js ? `<script>${js}</script>` : m;
  });
  // پل کنسول برای نمایش لاگ‌ها در پنل Output (شبیه VS Code)
  const bridge = `<script>(function(){var send=function(t,a){try{parent.postMessage({__arman:true,type:t,args:Array.prototype.map.call(a,function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}})},"*")}catch(e){}};["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o&&o.apply(console,arguments)}});window.addEventListener("error",function(e){send("error",[e.message])});window.addEventListener("unhandledrejection",function(e){send("error",[String(e.reason)])})})();</script>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, bridge + "</head>");
  else if (/<body[^>]*>/i.test(html)) html = html.replace(/<body([^>]*)>/i, "<body$1>" + bridge);
  else html = bridge + html;
  return html;
}

export function BuilderStudio() {
  const [name, setName] = useState("پروژه بدون عنوان");
  const [files, setFiles] = useState<FileEntry[]>(DEFAULT_FILES);
  const [active, setActive] = useState("index.html");
  const [openTabs, setOpenTabs] = useState<string[]>(["index.html"]);
  const [panel, setPanel] = useState<"files" | "search" | "templates">("files");
  const [showPreview, setShowPreview] = useState(true);
  const [findQuery, setFindQuery] = useState("");
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; vipUrl?: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  const [vip, setVip] = useState(false);
  const [customSlug, setCustomSlug] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [logs, setLogs] = useState<{ type: string; args: string[] }[]>([]);
  const [runKey, setRunKey] = useState(0);
  const [showOutput, setShowOutput] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [previewWidth, setPreviewWidth] = useState(420);
  const [flash, setFlash] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dirInputRef = useRef<HTMLInputElement | null>(null);

  const activeFile = files.find((f) => f.path === active) ?? files[0];
  const composed = useMemo(() => composePreview(files), [files]);
  const phpEntry = useMemo(() => findPhpEntry(files), [files]);
  const [phpPreview, setPhpPreview] = useState<string | null>(null);
  const [phpErr, setPhpErr] = useState<string | null>(null);
  const preview = phpEntry
    ? phpPreview ?? "<p style='font-family:system-ui;padding:2rem'>برای اجرای PHP دکمه «اجرا» را بزنید.</p>"
    : composed;
  const tree = useMemo(() => buildTree(files), [files]);
  const langLabel = (activeFile.path.split(".").pop() || "text").toUpperCase();

  function openFile(path: string) {
    setActive(path);
    setOpenTabs((t) => (t.includes(path) ? t : [...t, path]));
    setPaletteOpen(false);
    setPaletteQuery("");
  }
  function closeTab(path: string) {
    const next = openTabs.filter((t) => t !== path);
    setOpenTabs(next);
    if (active === path) setActive(next[next.length - 1] ?? files[0].path);
  }
  function updateContent(content: string) {
    setFiles((prev) => prev.map((f) => (f.path === activeFile.path ? { ...f, content } : f)));
  }
  function addFile() {
    const p = window.prompt("نام فایل (میتوانید پوشه هم بگذارید، مثل src/app.js):");
    if (!p) return;
    const clean = p.trim().replace(/^\/+/, "");
    if (files.some((f) => f.path === clean)) return alert("فایلی با این نام وجود دارد.");
    setFiles((prev) => [...prev, { path: clean, content: "" }]);
    openFile(clean);
  }
  function renameFile(path: string) {
    const p = window.prompt("نام جدید (میتوانید مسیر پوشه بدهید):", path);
    if (!p) return;
    const clean = p.trim().replace(/^\/+/, "");
    if (files.some((f) => f.path === clean && f.path !== path)) return alert("این نام قبلاً استفاده شده.");
    setFiles((prev) => prev.map((f) => (f.path === path ? { ...f, path: clean } : f)));
    setOpenTabs((t) => t.map((x) => (x === path ? clean : x)));
    if (active === path) setActive(clean);
  }
  function deleteFile(path: string) {
    if (files.length <= 1) return alert("حداقل یک فایل باید باقی بماند.");
    if (!confirm(`«${path}» حذف شود؟`)) return;
    const next = files.filter((f) => f.path !== path);
    setFiles(next);
    setOpenTabs((t) => t.filter((x) => x !== path));
    if (active === path) setActive(next[0].path);
  }
  function applyTemplate(t: Template) {
    const existing = new Set(files.map((f) => f.path));
    const additions = t.files.filter((f) => !existing.has(f.path));
    if (!additions.length) return alert("این قالب از قبل اضافه شده است.");
    setFiles((prev) => [...prev, ...additions]);
    openFile(additions[0].path);
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>, withDir: boolean) {
    const list = Array.from(e.target.files ?? []);
    if (!list.length) return;
    const entries = await Promise.all(
      list.map(async (file) => {
        const rel = withDir ? (file as File & { webkitRelativePath?: string }).webkitRelativePath : "";
        const path = (rel || file.name).replace(/^\/+/, "");
        let content = "";
        try {
          content = await file.text();
        } catch {
          content = "";
        }
        return { path, content };
      }),
    );
    setFiles((prev) => {
      const map = new Map(prev.map((f) => [f.path, f]));
      entries.forEach((en) => map.set(en.path, en));
      return Array.from(map.values());
    });
    if (entries[0]) openFile(entries[0].path);
    e.target.value = "";
  }

  function findNext() {
    const ta = taRef.current;
    if (!ta || !findQuery) return;
    const hay = ta.value;
    let idx = hay.indexOf(findQuery, ta.selectionEnd ?? 0);
    if (idx === -1) idx = hay.indexOf(findQuery);
    if (idx === -1) return alert("یافت نشد.");
    ta.focus();
    ta.setSelectionRange(idx, idx + findQuery.length);
    const before = hay.slice(0, idx).split("\n");
    setCursor({ line: before.length, col: before[before.length - 1].length + 1 });
  }

  function toggleFolder(path: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  async function publish() {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, files, customSlug: vip ? customSlug : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "انتشار ناموفق بود.");
      setResult({ url: data.url, vipUrl: data.vipUrl });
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

  function renderNodes(nodes: Node[], depth = 0) {
    return nodes.map((n) => {
      if (n.type === "folder") {
        const open = expanded.has(n.path) || depth === 0;
        return (
          <div key={n.path}>
            <button
              onClick={() => toggleFolder(n.path)}
              className="flex w-full items-center gap-1 rounded-md px-1 py-1.5 text-right text-sm text-white/70 hover:bg-white/5"
              style={{ paddingRight: depth * 12 + 4 }}
            >
              {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
              {open ? <FolderOpen className="h-4 w-4 text-amber-400/80" /> : <Folder className="h-4 w-4 text-amber-400/80" />}
              <span dir="ltr">{n.name}</span>
            </button>
            {open && n.children && renderNodes(n.children, depth + 1)}
          </div>
        );
      }
      return (
        <div
          key={n.path}
          className={cn(
            "group flex items-center gap-1 rounded-md px-1 py-1.5 text-sm",
            activeFile.path === n.path ? "bg-primary/20 text-white" : "text-white/70 hover:bg-white/5",
          )}
          style={{ paddingRight: depth * 12 + 22 }}
        >
          <button onClick={() => openFile(n.path)} className="flex flex-1 items-center gap-2 truncate text-right">
            <FileCode2 className="h-4 w-4 shrink-0 text-primary/80" />
            <span className="truncate" dir="ltr">{n.name}</span>
          </button>
          <button onClick={() => renameFile(n.path)} className="opacity-0 group-hover:opacity-100" title="تغییر نام">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => deleteFile(n.path)} className="opacity-0 group-hover:opacity-100 hover:text-red-400" title="حذف">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      );
    });
  }

  const paletteFiles = files
    .map((f) => f.path)
    .filter((p) => p.toLowerCase().includes(paletteQuery.toLowerCase()));

  // دریافت لاگ‌های کنسول از پیش‌نمایش
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setVip(Boolean(d?.user?.vip)))
      .catch(() => setVip(false));
  }, []);

  // دریافت لاگ‌های کنسول از پیش‌نمایش
  useEffect(() => {
    function onMsg(e: MessageEvent) {
      const d = e.data as { __arman?: boolean; type?: string; args?: string[] } | null;
      if (d && d.__arman && d.type && Array.isArray(d.args)) {
        setLogs((prev) => [...prev.slice(-199), { type: d.type!, args: d.args! }]);
      }
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  // بازیابی و ذخیره خودکار در localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("arman-studio");
      if (raw) {
        const d = JSON.parse(raw) as { files?: FileEntry[]; name?: string; active?: string };
        if (Array.isArray(d.files) && d.files.length) {
          setFiles(d.files);
          setActive(d.active && d.files.some((f) => f.path === d.active) ? d.active : d.files[0].path);
          setOpenTabs([d.active && d.files.some((f) => f.path === d.active) ? d.active : d.files[0].path]);
        }
        if (d.name) setName(d.name);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem("arman-studio", JSON.stringify({ files, name, active }));
      } catch {
        /* ignore */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [files, name, active, hydrated]);

  // اجرای پروژه PHP در مرورگر با php-wasm
  useEffect(() => {
    if (!phpEntry) return;
    let cancelled = false;
    runPhp(files, phpEntry)
      .then((r) => {
        if (cancelled) return;
        setPhpPreview(r.text);
        if (r.errors.trim()) setPhpErr(r.errors.trim());
      })
      .catch((e) => {
        if (!cancelled) setPhpErr(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey]);

  function flashMsg(msg: string) {
    setFlash(msg);
    setTimeout(() => setFlash(null), 1500);
  }

  function startResize(kind: "sidebar" | "preview") {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = kind === "sidebar" ? sidebarWidth : previewWidth;
      const onMove = (ev: MouseEvent) => {
        const dx = ev.clientX - startX;
        if (kind === "sidebar") setSidebarWidth(Math.min(420, Math.max(160, startW + dx)));
        else setPreviewWidth(Math.min(720, Math.max(280, startW - dx)));
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    };
  }

  function run() {
    setLogs([]);
    setPhpErr(null);
    setRunKey((k) => k + 1);
  }

  // میان‌بر Ctrl/Cmd+P برای Command Palette
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        try {
          localStorage.setItem("arman-studio", JSON.stringify({ files, name, active }));
        } catch {
          /* ignore */
        }
        flashMsg("ذخیره شد");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [files, name, active]);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border/60 bg-[#0b0d14] shadow-2xl"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
          e.preventDefault();
          setPaletteOpen((v) => !v);
        }
      }}
      tabIndex={-1}
    >
      {/* نوار عنوان شبیه VS Code */}
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#11141f] px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
        </div>
        <div className="mr-3 hidden items-center gap-4 text-xs text-white/50 md:flex">
          {["فایل", "ویرایش", "نمایش", "رفتن", "اجرا", "راهنما"].map((m) => (
            <span key={m} className="cursor-default hover:text-white/80">{m}</span>
          ))}
        </div>
        <div className="mx-auto flex items-center gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-7 max-w-[240px] border-white/10 bg-white/5 text-center text-xs text-white placeholder:text-white/40"
            placeholder="نام پروژه"
          />
          {vip && (
            <div className="flex items-center gap-1">
              <span className="text-xs text-white/50">/vip/</span>
              <Input
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                placeholder="my-site"
                dir="ltr"
                className="h-7 w-32 border-white/10 bg-white/5 text-xs text-white placeholder:text-white/40"
              />
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="grid h-7 w-7 place-items-center rounded-md bg-white/5 text-white/70 hover:bg-white/10"
            title="آپلود فایل"
          >
            <Upload className="h-4 w-4" />
          </button>
          <button
            onClick={run}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-white/5 px-2 text-xs text-white/70 hover:bg-white/10"
            title="اجرای مجدد (Run)"
          >
            <Play className="h-4 w-4" /> اجرا
          </button>
          <button
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-white/5 px-2 text-xs text-white/70 hover:bg-white/10"
          >
            <Eye className="h-4 w-4" /> {showPreview ? "پنهان" : "پیش‌نمایش"}
          </button>
          <button
            onClick={publish}
            disabled={loading}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-gradient-to-l from-primary to-accent px-3 text-xs font-bold text-white disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            انتشار
          </button>
        </div>
      </div>

      {/* ورودی‌های مخفی آپلود */}
      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => onUpload(e, false)} />
      <input
        ref={(el) => {
          dirInputRef.current = el;
          if (el) el.setAttribute("webkitdirectory", "");
        }}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => onUpload(e, true)}
      />

      {error && <div className="bg-red-500/15 px-4 py-2 text-sm text-red-300">{error}</div>}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2 border-b border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-300"
        >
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
            <a
              href={result.vipUrl}
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              className="rounded-lg bg-amber-500/20 px-2 py-1 text-xs font-bold text-amber-300"
            >
              {result.vipUrl}
            </a>
          )}
        </motion.div>
      )}

      {/* بدنه */}
      <div className="relative flex h-[70vh] min-h-[420px]">
        {/* اکتیویتی‌بار */}
        <div className="flex w-12 flex-col items-center gap-1 border-l border-white/10 bg-[#0b0d14] py-2">
          {([
            { id: "files", icon: Files, title: "فایل‌ها" },
            { id: "search", icon: Search, title: "جستجو" },
            { id: "templates", icon: LayoutTemplate, title: "قالب‌ها" },
          ] as const).map((a) => (
            <button
              key={a.id}
              onClick={() => setPanel(a.id)}
              className={cn(
                "grid h-10 w-10 place-items-center rounded-lg text-white/50 hover:text-white",
                panel === a.id && "bg-white/10 text-white",
              )}
              title={a.title}
            >
              <a.icon className="h-5 w-5" />
            </button>
          ))}
          <div className="mt-auto">
            <button
              onClick={() => setPaletteOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-lg text-white/50 hover:text-white"
              title="Command Palette (Ctrl+P)"
            >
              <Command className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* پنل کناری */}
        <div
          className="overflow-auto border-l border-white/10 bg-[#0e1018] p-2"
          style={{ width: sidebarWidth, minWidth: 160 }}
        >
          {panel === "files" && (
            <>
              <div className="mb-1 flex items-center justify-between px-1 py-1">
                <span className="text-xs font-bold uppercase text-white/60">اکتشاف</span>
                <div className="flex gap-1">
                  <button onClick={() => dirInputRef.current?.click()} className="grid h-6 w-6 place-items-center rounded bg-white/10 text-white/80" title="آپلود پوشه">
                    <FolderPlus className="h-4 w-4" />
                  </button>
                  <button onClick={addFile} className="grid h-6 w-6 place-items-center rounded bg-white/10 text-white/80" title="فایل جدید">
                    <FilePlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-0.5">{renderNodes(tree)}</div>
            </>
          )}

          {panel === "search" && (
            <div className="space-y-2 p-1">
              <span className="text-xs font-bold text-white/60">جستجو در فایل</span>
              <input
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && findNext()}
                placeholder="عبارت..."
                className="h-9 w-full rounded-lg border border-white/10 bg-white/5 px-2 text-sm text-white placeholder:text-white/40"
              />
              <button onClick={findNext} className="h-9 w-full rounded-lg bg-primary/80 text-sm font-bold text-white">
                بعدی
              </button>
            </div>
          )}

          {panel === "templates" && (
            <div className="space-y-1 p-1">
              <span className="text-xs font-bold text-white/60">قالب‌ها</span>
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  onClick={() => applyTemplate(t)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-right text-sm text-white/80 hover:bg-white/5"
                >
                  <span>{t.icon}</span> {t.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* دستگیره تغییر اندازه سایدبار */}
        <div
          onMouseDown={startResize("sidebar")}
          className="w-1 cursor-col-resize bg-white/5 hover:bg-primary/50"
        />

        {/* تب‌ها + ویرایشگر */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#0b0d14] px-3 py-1 text-[11px] text-white/50">
            {activeFile.path.split("/").map((part, i, arr) => (
              <span key={i} className="flex items-center gap-1">
                <span className={i === arr.length - 1 ? "text-white/80" : ""}>{part}</span>
                {i < arr.length - 1 && <ChevronLeft className="h-3 w-3" />}
              </span>
            ))}
          </div>
          <div className="flex overflow-x-auto border-b border-white/10 bg-[#0e1018]">
            {openTabs.map((t) => (
              <div
                key={t}
                className={cn(
                  "flex items-center gap-2 border-l border-white/10 px-3 py-2 text-xs",
                  active === t ? "bg-[#0b0d14] text-white" : "text-white/50",
                )}
              >
                <button onClick={() => openFile(t)} dir="ltr">{t.split("/").pop()}</button>
                <button onClick={() => closeTab(t)} className="text-white/40 hover:text-white">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              value={activeFile.content}
              path={activeFile.path}
              onChange={updateContent}
              onCursor={(line, col) => setCursor({ line, col })}
              onReady={(ta) => (taRef.current = ta)}
            />
          </div>
        </div>

        {/* پیش‌نمایش */}
        {showPreview && (
          <>
            <div
              onMouseDown={startResize("preview")}
              className="hidden w-1 cursor-col-resize bg-white/5 hover:bg-primary/50 lg:block"
            />
            <div
              className="hidden flex-col border-r border-white/10 bg-white lg:flex"
              style={{ width: previewWidth, minWidth: 280 }}
            >
            <div className="flex items-center justify-between border-b border-black/10 bg-[#f3f4f6] px-3 py-2 text-xs text-gray-600">
              <span>پیش‌نمایش زنده</span>
              <span dir="ltr">{phpEntry ?? "index.html"}</span>
            </div>
            {phpErr && (
              <div dir="ltr" className="max-h-24 overflow-auto border-b border-red-200 bg-red-50 px-3 py-1.5 text-[11px] text-red-600">
                {phpErr}
              </div>
            )}
            <iframe key={runKey} title="پیش‌نمایش" srcDoc={preview} sandbox="allow-scripts allow-forms allow-modals" className="h-full w-full" />
            </div>
          </>
        )}

        {/* Command Palette */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-start justify-center bg-black/40 pt-16"
              onClick={() => setPaletteOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                onClick={(e) => e.stopPropagation()}
                className="w-[560px] max-w-[90%] overflow-hidden rounded-xl border border-white/10 bg-[#1b1e2b] shadow-2xl"
              >
                <input
                  autoFocus
                  value={paletteQuery}
                  onChange={(e) => setPaletteQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && paletteFiles[0]) openFile(paletteFiles[0]);
                    if (e.key === "Escape") setPaletteOpen(false);
                  }}
                  placeholder="نام فایل را تایپ کنید..."
                  className="w-full border-b border-white/10 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none"
                />
                <ul className="max-h-72 overflow-auto py-1">
                  {paletteFiles.length === 0 && (
                    <li className="px-4 py-2 text-sm text-white/40">موردی یافت نشد.</li>
                  )}
                  {paletteFiles.map((p) => (
                    <li key={p}>
                      <button
                        onClick={() => openFile(p)}
                        className="flex w-full items-center gap-2 px-4 py-2 text-right text-sm text-white/80 hover:bg-white/10"
                      >
                        <FileCode2 className="h-4 w-4 text-primary/80" />
                        <span dir="ltr">{p}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* پنل Output (کنسول) */}
      <div className="border-t border-white/10 bg-[#0e1018]">
        <div className="flex items-center justify-between px-3 py-1.5 text-xs text-white/60">
          <button onClick={() => setShowOutput((v) => !v)} className="flex items-center gap-1 hover:text-white">
            <Terminal className="h-3.5 w-3.5" /> Output ({logs.length})
          </button>
          <button onClick={() => setLogs([])} className="hover:text-white" title="پاک کردن">
            <Trash className="h-3.5 w-3.5" />
          </button>
        </div>
        {showOutput && (
          <div className="max-h-40 overflow-auto px-3 pb-2 font-mono text-xs leading-5">
            {logs.length === 0 ? (
              <span className="text-white/30">لاگ‌ها و خطاهای کنسول اینجا نمایش داده می‌شوند...</span>
            ) : (
              logs.map((l, i) => (
                <div
                  key={i}
                  className={cn(
                    l.type === "error"
                      ? "text-red-400"
                      : l.type === "warn"
                        ? "text-amber-300"
                        : "text-white/80",
                  )}
                >
                  {l.args.join(" ")}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* نوار وضعیت */}
      <div className="flex items-center justify-between border-t border-white/10 bg-[#11141f] px-3 py-1 text-xs text-white/60">
        <div className="flex items-center gap-3">
          <span dir="ltr">{activeFile.path}</span>
          <span>خط {cursor.line}، ستون {cursor.col}</span>
        </div>
        <div className="flex items-center gap-3">
          {flash && <span className="text-emerald-400">{flash}</span>}
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(activeFile.content);
              flashMsg("کپی شد");
            }}
            className="hover:text-white"
            title="کپی فایل"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              const blob = new Blob([activeFile.content], { type: "text/plain;charset=utf-8" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = activeFile.path.split("/").pop() || "file.txt";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="hover:text-white"
            title="دانلود فایل"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <span>{langLabel}</span>
          <span>UTF-8</span>
          <span>۲ فاصله</span>
          <span className="hidden sm:inline">⌘P</span>
        </div>
      </div>
    </div>
  );
}