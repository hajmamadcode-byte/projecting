"use client";

import Editor from "@monaco-editor/react";

/** تبدیل پسوند فایل به زبان برنامه‌نویسی برای هایلایت */
function languageOf(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    js: "javascript",
    mjs: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    json: "json",
    md: "markdown",
    py: "python",
    php: "php",
    java: "java",
    c: "c",
    cpp: "cpp",
    cs: "csharp",
    go: "go",
    rs: "rust",
    rb: "ruby",
    sh: "shell",
    bash: "shell",
    sql: "sql",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml",
    toml: "ini",
    ini: "ini",
    vue: "html",
    svelte: "html",
  };
  return map[ext] ?? "plaintext";
}

export default function CodeEditor({
  value,
  path,
  onChange,
}: {
  value: string;
  path: string;
  onChange: (v: string) => void;
}) {
  return (
    <Editor
      height="100%"
      language={languageOf(path)}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      theme="vs-dark"
      options={{
        fontSize: 14,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        lineNumbers: "on",
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: "on",
        smoothScrolling: true,
        cursorBlinking: "smooth",
        padding: { top: 16 },
      }}
    />
  );
}