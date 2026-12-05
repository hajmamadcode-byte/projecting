import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { phpShellHtml } from "@/lib/php-shell";

export const runtime = "nodejs";

type FileEntry = { path: string; content: string };

const HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy":
    "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "public, max-age=0, must-revalidate",
};

function page(title: string, heading: string, message: string, color: string, status = 200): Response {
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;min-height:100vh;margin:0}.box{text-align:center;padding:2rem}h1{font-size:2.5rem;background:${color};-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>${heading}</h1><p>${message}</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

/** GET /<short> — لینک کوتاه/سفارشی برای صفحات میزبانی‌شده و پروژه‌ها */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ short: string }> },
) {
  const { short } = await params;
  const key = decodeURIComponent(short).toLowerCase();

  const hosted = await prisma.hostedPage.findFirst({
    where: { OR: [{ slug: key }, { vipSlug: key }, { customDomain: key }] },
  });
  if (hosted) {
    if (hosted.blocked) return page("مسدود شده", "مسدود شده", "این صفحه توسط مدیر مسدود شده است.", "linear-gradient(90deg,#ef4444,#f59e0b)", 403);
    if (hosted.videoPending) return page("در انتظار تایید", "در انتظار تایید", "این صفحه دارای ویدیو است و باید تایید شود.", "linear-gradient(90deg,#f59e0b,#a855f7)", 403);
    prisma.hostedPage.update({ where: { id: hosted.id }, data: { views: { increment: 1 } } }).catch(() => undefined);
    return new Response(hosted.html, { status: 200, headers: HTML_HEADERS });
  }

  const project = await prisma.siteProject.findFirst({
    where: { OR: [{ slug: key }, { vipSlug: key }, { customDomain: key }] },
  });
  if (project) {
    if (project.blocked) return page("مسدود شده", "مسدود شده", "این پروژه توسط مدیر مسدود شده است.", "linear-gradient(90deg,#ef4444,#f59e0b)", 403);
    if (project.videoPending) return page("در انتظار تایید", "در انتظار تایید", "این پروژه دارای ویدیو است و باید تایید شود.", "linear-gradient(90deg,#f59e0b,#a855f7)", 403);
    let files: FileEntry[];
    try {
      files = JSON.parse(project.files) as FileEntry[];
    } catch {
      return page("یافت نشد", "۴۰۴", "این پروژه پیدا نشد.", "linear-gradient(90deg,#a855f7,#ec4899,#f59e0b)", 404);
    }
    const entry =
      files.find((f) => /\.html?$/i.test(f.path)) ??
      files.find((f) => /\.php$/i.test(f.path)) ??
      files[0];
    if (!entry) return page("یافت نشد", "۴۰۴", "فایل ورودی یافت نشد.", "linear-gradient(90deg,#a855f7,#ec4899,#f59e0b)", 404);
    prisma.siteProject.update({ where: { id: project.id }, data: { views: { increment: 1 } } }).catch(() => undefined);
    if (/\.php$/i.test(entry.path)) {
      return new Response(phpShellHtml(files, entry.path), { status: 200, headers: { ...HTML_HEADERS, "Cache-Control": "no-store" } });
    }
    return new Response(entry.content, { status: 200, headers: HTML_HEADERS });
  }

  return page("یافت نشد", "۴۰۴", "این لینک پیدا نشد.", "linear-gradient(90deg,#a855f7,#ec4899,#f59e0b)", 404);
}