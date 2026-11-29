"use client";

import { useMemo, useRef, useState } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-python";
import "prismjs/components/prism-php";
import "prismjs/components/prism-java";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-ruby";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-json";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-yaml";
import { Upload, ClipboardPaste, Trash2, Copy, Download, Play, Code2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { runPhp } from "@/lib/php-runtime";

const LANGS: Record<string, string> = {
  html: "markup",
  htm: "markup",
  xml: "markup",
  svg: "markup",
  css: "css",
  js: "javascript",
  mjs: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  json: "json",
  md: "markdown",
  py: "python",
  php: "php",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cs: "csharp",
  go: "go",
  rs: "rust",
  rb: "ruby",
  sql: "sql",
  yaml: "yaml",
  yml: "yaml",
  sh: "bash",
  bash: "bash",
};

const SAMPLE = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>نمونه</title>
  <style>
    body { font-family: system-ui; background: #0b0913; color: #eee;
           display: grid; place-items: center; height: 100vh; margin: 0; }
    h1 { background: linear-gradient(90deg,#a855f7,#ec4899,#f59e0b);
         -webkit-background-clip: text; background-clip: text; color: transparent; }
  </style>
</head>
<body>
  <h1>سلام دنیا 👋</h1>
</body>
</html>`;

export function Playground() {
  const [code, setCode] = useState(SAMPLE);
  const [lang, setLang] = useState("markup");
  const [filename, setFilename] = useState("index.html");
  const [phpOut, setPhpOut] = useState<string | null>(null);
  const [phpErr, setPhpErr] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isPhp = /\.php$/i.test(filename) || lang === "php";

  const highlighted = useMemo(() => {
    try {
      const grammar = Prism.languages[lang];
      if (grammar) return Prism.highlight(code, grammar, lang);
    } catch {
      /* ignore */
    }
    return code.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }, [code, lang]);

  function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    setLang(LANGS[ext] ?? "markup");
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = () => setCode(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setCode(text);
    } catch {
      /* ignore */
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(code);
  }

  function download() {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "code.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function run() {
    if (!isPhp || running) return;
    setRunning(true);
    setPhpErr(null);
    try {
      const res = await runPhp([{ path: filename || "index.php", content: code }], filename || "index.php");
      setPhpOut(res.text);
      if (res.errors.trim()) setPhpErr(res.errors.trim());
    } catch (err) {
      setPhpErr(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* نوار ابزار */}
      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-3">
        <input
          ref={fileRef}
          type="file"
          onChange={onUpload}
          className="hidden"
          accept=".html,.htm,.css,.js,.jsx,.ts,.tsx,.json,.md,.py,.php,.java,.c,.cpp,.cs,.go,.rs,.rb,.sql,.yaml,.yml,.sh,.txt"
        />
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" /> آپلود فایل
        </Button>
        <Button variant="outline" size="sm" onClick={paste}>
          <ClipboardPaste className="h-4 w-4" /> پیست از کلیپ‌بورد
        </Button>
        <Button variant="ghost" size="sm" onClick={copy}>
          <Copy className="h-4 w-4" /> کپی
        </Button>
        <Button variant="ghost" size="sm" onClick={download}>
          <Download className="h-4 w-4" /> دانلود
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCode("")}>
          <Trash2 className="h-4 w-4" /> پاک‌کردن
        </Button>
        {isPhp && (
          <Button size="sm" onClick={run} disabled={running}>
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            اجرای PHP
          </Button>
        )}
        <span className="mr-auto flex items-center gap-2 text-xs text-muted-foreground">
          <Code2 className="h-4 w-4" />
          {filename}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ورودی کد */}
        <div className="glass overflow-hidden rounded-2xl">
          <div className="border-b border-border/60 px-4 py-2 text-sm font-bold">کد ورودی</div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            dir="ltr"
            className="h-[50vh] w-full resize-none bg-[#0b0d14] p-4 font-mono text-sm text-white outline-none"
            placeholder="کد خود را اینجا پیست کنید یا فایل آپلود کنید..."
          />
        </div>

        {/* نمایش کد */}
        <div className="glass overflow-hidden rounded-2xl">
          <div className="border-b border-border/60 px-4 py-2 text-sm font-bold">نمایش کد</div>
          <pre
            dir="ltr"
            className="h-[50vh] overflow-auto bg-[#0b0d14] p-4 font-mono text-sm leading-6 text-white"
            dangerouslySetInnerHTML={{ __html: highlighted + "\n" }}
          />
        </div>
      </div>

      {/* پیش‌نمایش زنده */}
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 text-sm font-bold">
          <Play className="h-4 w-4 text-primary" /> پیش‌نمایش زنده
          {isPhp && <span className="text-xs font-normal text-muted-foreground">(خروجی PHP)</span>}
        </div>
        {phpErr && (
          <div className="border-b border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-300" dir="ltr">
            {phpErr}
          </div>
        )}
        <iframe
          title="preview"
          sandbox="allow-scripts"
          srcDoc={
            isPhp
              ? phpOut ?? (running
                  ? "<p style='font-family:system-ui;padding:2rem'>در حال اجرای PHP…</p>"
                  : "<p style='font-family:system-ui;padding:2rem'>برای دیدن خروجی، دکمه «اجرای PHP» را بزنید.</p>")
              : code
          }
          className="h-[50vh] w-full bg-white"
        />
      </div>
    </div>
  );
}