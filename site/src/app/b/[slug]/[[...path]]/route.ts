import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { phpShellHtml } from "@/lib/php-shell";

export const runtime = "nodejs";

type FileEntry = { path: string; content: string };

const MIME: Record<string, string> = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  ico: "image/x-icon",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  txt: "text/plain; charset=utf-8",
  md: "text/markdown; charset=utf-8",
  xml: "application/xml; charset=utf-8",
  webmanifest: "application/manifest+json",
  php: "text/plain; charset=utf-8",
  py: "text/plain; charset=utf-8",
  rb: "text/plain; charset=utf-8",
  go: "text/plain; charset=utf-8",
  rs: "text/plain; charset=utf-8",
  java: "text/plain; charset=utf-8",
  c: "text/plain; charset=utf-8",
  h: "text/plain; charset=utf-8",
  cpp: "text/plain; charset=utf-8",
  hpp: "text/plain; charset=utf-8",
  cs: "text/plain; charset=utf-8",
  sh: "text/plain; charset=utf-8",
  bash: "text/plain; charset=utf-8",
  sql: "text/plain; charset=utf-8",
  kt: "text/plain; charset=utf-8",
  swift: "text/plain; charset=utf-8",
  dart: "text/plain; charset=utf-8",
  lua: "text/plain; charset=utf-8",
  pl: "text/plain; charset=utf-8",
  r: "text/plain; charset=utf-8",
  jl: "text/plain; charset=utf-8",
  scala: "text/plain; charset=utf-8",
  ex: "text/plain; charset=utf-8",
  erl: "text/plain; charset=utf-8",
  hs: "text/plain; charset=utf-8",
  clj: "text/plain; charset=utf-8",
  groovy: "text/plain; charset=utf-8",
  m: "text/plain; charset=utf-8",
  ps1: "text/plain; charset=utf-8",
  vb: "text/plain; charset=utf-8",
  graphql: "text/plain; charset=utf-8",
  gql: "text/plain; charset=utf-8",
  proto: "text/plain; charset=utf-8",
  env: "text/plain; charset=utf-8",
  gitignore: "text/plain; charset=utf-8",
};

function contentType(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return MIME[ext] ?? "application/octet-stream";
}

/** GET /b/[slug]/** — سرو پروژه حرفه‌ای چندفایلی */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string; path?: string[] }> },
) {
  const { slug, path } = await params;

  const project = await prisma.siteProject.findUnique({ where: { slug } });
  if (!project) return notFound();
  if (project.blocked) return blocked();
  if (project.videoPending) return pending();

  let files: FileEntry[];
  try {
    files = JSON.parse(project.files) as FileEntry[];
  } catch {
    return notFound();
  }

  // مسیر درخواستی (پیش‌فرض index.html)
  let requested = (path ?? []).join("/").replace(/^\/+/, "");
  if (!requested) {
    requested =
      files.find((f) => f.path === "index.html")?.path ??
      files.find((f) => f.path === "index.php")?.path ??
      "index.html";
  }

  let file = files.find((f) => f.path === requested);
  // اگر پوشه بود، index.html داخلش را امتحان کن
  if (!file && !requested.endsWith("/")) {
    file = files.find((f) => f.path === `${requested}/index.html`);
    if (!file) file = files.find((f) => f.path === `${requested}/index.php`);
  }
  if (!file) return notFound();

  prisma.siteProject
    .update({ where: { id: project.id }, data: { views: { increment: 1 } } })
    .catch(() => undefined);

  // فایل PHP در مرورگر بازدیدکننده اجرا می‌شود (بدون سرور PHP).
  if (/\.php$/i.test(file.path)) {
    return new Response(phpShellHtml(files, file.path), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy":
          "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  }

  const isHtml = /\.html?$/i.test(file.path);

  return new Response(file.content, {
    status: 200,
    headers: {
      "Content-Type": contentType(file.path),
      "Content-Security-Policy":
        "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN",
      "Cache-Control": "public, max-age=0, must-revalidate",
      ...(isHtml ? {} : {}),
    },
  });
}

function blocked() {
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>مسدود شده</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:3rem;background:linear-gradient(90deg,#ef4444,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>مسدود شده</h1><p>این پروژه توسط مدیر مسدود شده است.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
  return new Response(html, {
    status: 403,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function pending() {
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>در انتظار تایید</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:2.5rem;background:linear-gradient(90deg,#f59e0b,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>در انتظار تایید</h1><p>این پروژه دارای ویدیو است و باید توسط مدیر تایید شود.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
  return new Response(html, {
    status: 403,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function notFound() {
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>یافت نشد</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:3rem;background:linear-gradient(90deg,#a855f7,#ec4899,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>۴۰۴</h1><p>این پروژه پیدا نشد.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
  return new Response(html, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}