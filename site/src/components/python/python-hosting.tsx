"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Play,
  Terminal,
  Package,
  Upload,
  FileCode2,
  Folder,
  Loader2,
  Download,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import CodeEditor from "@/components/builder/editor";

type PyFile = { path: string; content: string };

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";
const DEFAULT_FILES: PyFile[] = [
  {
    path: "main.py",
    content: `print("سلام دنیا! 👋")\n\nfor i in range(1, 6):\n    print("خط", i)\n`,
  },
];

type PyodideInterface = {
  runPython: (code: string) => unknown;
  loadPackages: (names: string[]) => Promise<void>;
  FS: {
    mkdirTree: (path: string) => void;
    writeFile: (path: string, data: string) => void;
    readdir: (path: string) => string[];
  };
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInterface>;
  }
}

const STARTER_PACKAGES = [
  "numpy",
  "pandas",
  "matplotlib",
  "requests",
  "beautifulsoup4",
  "sympy",
  "scikit-learn",
  "pyyaml",
  "pillow",
  "tqdm",
];

export function PythonHosting() {
  const [files, setFiles] = useState<PyFile[]>(DEFAULT_FILES);
  const [active, setActive] = useState("main.py");
  const [output, setOutput] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [loadingRuntime, setLoadingRuntime] = useState(false);
  const [ready, setReady] = useState(false);
  const [pkgInput, setPkgInput] = useState("");
  const [installing, setInstalling] = useState(false);
  const [pkgLog, setPkgLog] = useState<string>("");
  const pyRef = useRef<PyodideInterface | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLPreElement>(null);

  const activeFile = files.find((f) => f.path === active) ?? files[0];

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight;
  }, [output]);

  async function ensureRuntime(): Promise<PyodideInterface> {
    if (pyRef.current) return pyRef.current;
    setLoadingRuntime(true);
    try {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>("script[data-pyodide]");
          if (existing) {
            existing.addEventListener("load", () => resolve());
            existing.addEventListener("error", () => reject(new Error("بارگذاری Pyodide ناموفق بود.")));
            return;
          }
          const s = document.createElement("script");
          s.src = PYODIDE_URL + "pyodide.js";
          s.dataset.pyodide = "1";
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("بارگذاری Pyodide ناموفق بود."));
          document.head.appendChild(s);
        });
      }
      const py = await window.loadPyodide!({ indexURL: PYODIDE_URL });
      py.setStdout({ batched: (s) => setOutput((p) => p + s + "\n") });
      py.setStderr({ batched: (s) => setOutput((p) => p + s + "\n") });
      pyRef.current = py;
      setReady(true);
      return py;
    } finally {
      setLoadingRuntime(false);
    }
  }

  async function run() {
    if (running) return;
    setRunning(true);
    setOutput("");
    try {
      const py = await ensureRuntime();
      for (const f of files) {
        const parts = f.path.split("/");
        let acc = "/home/pyodide";
        for (let i = 0; i < parts.length - 1; i++) {
          acc += "/" + parts[i];
          try {
            py.FS.mkdirTree(acc);
          } catch {
            /* exists */
          }
        }
        py.FS.writeFile("/home/pyodide/" + f.path, f.content);
      }
      py.runPython(
        `import sys\nsys.path.insert(0, "/home/pyodide")\n` +
          `exec(open("/home/pyodide/${activeFile.path}").read())`,
      );
    } catch (e) {
      setOutput((p) => p + "\n" + (e instanceof Error ? e.message : String(e)));
    } finally {
      setRunning(false);
    }
  }

  async function installPackages() {
    const names = pkgInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length || installing) return;
    setInstalling(true);
    setPkgLog("");
    try {
      const py = await ensureRuntime();
      await py.loadPackages(names);
      setPkgLog("نصب شد: " + names.join(", "));
      setPkgInput("");
    } catch (e) {
      setPkgLog("خطا: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setInstalling(false);
    }
  }

  function updateContent(content: string) {
    setFiles((prev) => prev.map((f) => (f.path === activeFile.path ? { ...f, content } : f)));
  }

  function addFile() {
    const p = window.prompt("نام فایل (مثلاً app.py یا utils/helper.py):");
    if (!p) return;
    const clean = p.trim().replace(/^\/+/, "");
    if (!clean) return;
    if (files.some((f) => f.path === clean)) return alert("این فایل وجود دارد.");
    if (!clean.endsWith(".py")) {
      if (!confirm("پسوند .py ندارد؛ باز هم ساخته شود؟")) return;
    }
    setFiles((prev) => [...prev, { path: clean, content: "" }]);
    setActive(clean);
  }

  function deleteFile(path: string) {
    if (files.length <= 1) return alert("حداقل یک فایل باید بماند.");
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

  function downloadProject() {
    const blob = new Blob([JSON.stringify(files, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "python-project.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* نوار ابزار */}
      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-3">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
            ready ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300",
          )}
        >
          <Cpu className="h-3.5 w-3.5" />
          {ready ? "مفسر آماده" : "مفسر بارگذاری نشده"}
        </span>
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={onUpload}
          accept=".py,.txt,.json,.csv,.md,.html,.css,.js"
        />
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" /> آپلود فایل
        </Button>
        <Button variant="outline" size="sm" onClick={addFile}>
          <Plus className="h-4 w-4" /> فایل/پوشه
        </Button>
        <Button size="sm" onClick={run} disabled={running || loadingRuntime}>
          {running || loadingRuntime ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          اجرا
        </Button>
        <Button variant="ghost" size="sm" onClick={downloadProject}>
          <Download className="h-4 w-4" /> دانلود پروژه
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        {/* فایل‌ها */}
        <div className="glass rounded-2xl p-2">
          <div className="mb-1 flex items-center gap-1 px-2 py-1 text-xs font-bold uppercase text-muted-foreground">
            <Folder className="h-3.5 w-3.5" /> فایل‌ها
          </div>
          <ul className="space-y-0.5">
            {files.map((f) => (
              <li
                key={f.path}
                className={cn(
                  "group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm",
                  activeFile.path === f.path
                    ? "bg-primary/20 text-white"
                    : "text-white/70 hover:bg-white/5",
                )}
              >
                <button
                  onClick={() => setActive(f.path)}
                  className="flex flex-1 items-center gap-2 truncate text-right"
                >
                  <FileCode2 className="h-4 w-4 shrink-0 text-primary/80" />
                  <span className="truncate" dir="ltr">
                    {f.path}
                  </span>
                </button>
                <button
                  onClick={() => deleteFile(f.path)}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400"
                  title="حذف"
                >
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
            <span className="text-xs font-normal text-muted-foreground">Python</span>
          </div>
          <CodeEditor value={activeFile.content} path={activeFile.path} onChange={updateContent} />
        </div>
      </div>

      {/* کتابخانه‌ها */}
      <div className="glass rounded-2xl p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold">
          <Package className="h-4 w-4 text-primary" /> کتابخانه‌ها
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={pkgInput}
            onChange={(e) => setPkgInput(e.target.value)}
            placeholder="نام کتابخانه‌ها با کاما: numpy, pandas"
            dir="ltr"
            className="h-9 max-w-sm text-sm"
          />
          <Button size="sm" onClick={installPackages} disabled={installing || !pkgInput.trim()}>
            {installing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Package className="h-4 w-4" />}
            نصب
          </Button>
        </div>
        {pkgLog && (
          <div dir="ltr" className="mt-2 rounded-lg bg-black/30 px-3 py-1.5 text-xs text-white/80">
            {pkgLog}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STARTER_PACKAGES.map((p) => (
            <button
              key={p}
              onClick={() => setPkgInput((v) => (v ? v + ", " + p : p))}
              className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-white/70 hover:bg-primary/20 hover:text-white"
              dir="ltr"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* ترمینال */}
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 text-sm font-bold">
          <Terminal className="h-4 w-4 text-primary" /> ترمینال
          <span className="text-xs font-normal text-muted-foreground">(خروجی برنامه)</span>
        </div>
        <pre
          ref={outRef}
          dir="ltr"
          className="max-h-[40vh] min-h-[120px] overflow-auto bg-[#0b0d14] p-4 font-mono text-xs leading-6 text-emerald-300"
        >
          {output || "برای دیدن خروجی، دکمه اجرا را بزنید."}
        </pre>
      </div>
    </div>
  );
}