"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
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
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-json";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-ini";
import "prismjs/components/prism-scss";
import "prismjs/components/prism-docker";
import "prismjs/components/prism-swift";
import "prismjs/components/prism-kotlin";
import "prismjs/components/prism-dart";
import "prismjs/components/prism-lua";
import "prismjs/components/prism-perl";
import "prismjs/components/prism-r";
import "prismjs/components/prism-julia";
import "prismjs/components/prism-scala";
import "prismjs/components/prism-elixir";
import "prismjs/components/prism-erlang";
import "prismjs/components/prism-haskell";
import "prismjs/components/prism-clojure";
import "prismjs/components/prism-groovy";
import "prismjs/components/prism-objectivec";
import "prismjs/components/prism-powershell";
import "prismjs/components/prism-visual-basic";
import "prismjs/components/prism-graphql";
import "prismjs/components/prism-protobuf";
import "prismjs/components/prism-latex";

const LANG: Record<string, string> = {
  html: "markup",
  htm: "markup",
  xml: "markup",
  svg: "markup",
  vue: "markup",
  css: "css",
  scss: "scss",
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
  ini: "ini",
  toml: "ini",
  dockerfile: "docker",
  swift: "swift",
  kt: "kotlin",
  kts: "kotlin",
  dart: "dart",
  lua: "lua",
  pl: "perl",
  pm: "perl",
  r: "r",
  jl: "julia",
  scala: "scala",
  ex: "elixir",
  exs: "elixir",
  erl: "erlang",
  hrl: "erlang",
  hs: "haskell",
  clj: "clojure",
  cljs: "clojure",
  groovy: "groovy",
  m: "objectivec",
  mm: "objectivec",
  ps1: "powershell",
  psm1: "powershell",
  vb: "visual-basic",
  vbs: "visual-basic",
  tex: "latex",
  rst: "markup",
  graphql: "graphql",
  gql: "graphql",
  proto: "protobuf",
};

function langOf(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return LANG[ext] ?? "markup";
}

export default function CodeEditor({
  value,
  path,
  onChange,
  onCursor,
  onReady,
}: {
  value: string;
  path: string;
  onChange: (v: string) => void;
  onCursor?: (line: number, col: number) => void;
  onReady?: (ta: HTMLTextAreaElement) => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [wrap, setWrap] = useState(false);

  const lang = langOf(path);
  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const deferredValue = useDeferredValue(value);

  const highlighted = useMemo(() => {
    try {
      const grammar = Prism.languages[lang];
      if (grammar) return Prism.highlight(deferredValue, grammar, lang);
    } catch {
      /* ignore */
    }
    return deferredValue.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }, [deferredValue, lang]);

  function syncScroll() {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  }

  function updateCursor() {
    const ta = taRef.current;
    if (!ta || !onCursor) return;
    const upto = ta.value.slice(0, ta.selectionStart).split("\n");
    onCursor(upto.length, upto[upto.length - 1].length + 1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const ta = e.currentTarget;
    // Tab -> دو فاصله
    if (e.key === "Tab") {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = value.slice(0, start) + "  " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
    // بستن خودکار آکولاد/پرانتز/کوئوت
    const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" };
    if (pairs[e.key] && ta.selectionStart === ta.selectionEnd) {
      e.preventDefault();
      const s = ta.selectionStart;
      const insert = e.key + pairs[e.key];
      onChange(value.slice(0, s) + insert + value.slice(s));
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = s + 1;
      });
    }
  }

  useEffect(() => {
    syncScroll();
  }, [value]);

  useEffect(() => {
    if (taRef.current) onReady?.(taRef.current);
  }, [onReady]);

  const sharedStyle: React.CSSProperties = {
    fontFamily: "var(--font-fira), 'Fira Code', ui-monospace, monospace",
    fontSize: 14,
    lineHeight: "22px",
    tabSize: 2,
    padding: "16px",
    whiteSpace: wrap ? "pre-wrap" : "pre",
    wordBreak: wrap ? "break-word" : "normal",
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#0b0d14]">
      {/* شماره خطوط */}
      <div
        ref={gutterRef}
        className="select-none overflow-hidden border-l border-white/5 bg-[#0b0d14] py-4 text-right text-xs text-white/30"
        style={{ ...sharedStyle, padding: "16px 10px", minWidth: 48 }}
      >
        {Array.from({ length: lineCount }).map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      {/* ناحیه کد */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden text-white"
          style={sharedStyle}
          dangerouslySetInnerHTML={{ __html: highlighted + "\n" }}
        />
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={onKeyDown}
          onKeyUp={updateCursor}
          onClick={updateCursor}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="absolute inset-0 resize-none overflow-auto bg-transparent text-transparent caret-white outline-none"
          style={{ ...sharedStyle, WebkitTextFillColor: "transparent" }}
        />
      </div>
    </div>
  );
}