import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { phpShellHtml } from "@/lib/php-shell";

export const runtime = "nodejs";

function htmlPage(title: string, heading: string, message: string, color: string): Response {
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:2.5rem;background:${color};-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>${heading}</h1><p>${message}</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
  return new Response(html, { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

/** GET /vip/[slug] — سرو لینک سفارشی کاربران VIP */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const page =
    (await prisma.hostedPage.findUnique({ where: { vipSlug: slug } })) ??
    (await prisma.hostedPage.findUnique({ where: { customDomain: slug } }));
  const project = page
    ? null
    : (await prisma.siteProject.findUnique({ where: { vipSlug: slug } })) ??
      (await prisma.siteProject.findUnique({ where: { customDomain: slug } }));

  if (!page && !project) {
    return new Response(
      `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>یافت نشد</title></head><body style="font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h1>۴۰۴</h1><p>این لینک VIP پیدا نشد.</p><a href="/" style="color:#a855f7">بازگشت</a></div></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  const blocked = page ? page.blocked : project!.blocked;
  const videoPending = page ? page.videoPending : project!.videoPending;
  if (blocked) return htmlPage("مسدود شده", "مسدود شده", "این صفحه توسط مدیر مسدود شده است.", "linear-gradient(90deg,#ef4444,#f59e0b)");
  if (videoPending)
    return htmlPage("در انتظار تایید", "در انتظار تایید", "این صفحه دارای ویدیو است و باید توسط مدیر تایید شود.", "linear-gradient(90deg,#f59e0b,#a855f7)");

  if (page) {
    prisma.hostedPage.update({ where: { id: page.id }, data: { views: { increment: 1 } } }).catch(() => undefined);
    return new Response(page.html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  }

  // پروژه حرفه‌ای
  const p = project!;
  let files: { path: string; content: string }[];
  try {
    files = JSON.parse(p.files) as { path: string; content: string }[];
  } catch {
    return new Response("پروژه نامعتبر است.", { status: 500 });
  }
  const entry =
    files.find((f) => /\.html?$/i.test(f.path)) ??
    files.find((f) => /\.php$/i.test(f.path)) ??
    files[0];
  if (!entry) return new Response("فایل ورودی یافت نشد.", { status: 404 });
  prisma.siteProject.update({ where: { id: p.id }, data: { views: { increment: 1 } } }).catch(() => undefined);

  // پروژه PHP در مرورگر بازدیدکننده اجرا می‌شود.
  if (/\.php$/i.test(entry.path)) {
    return new Response(phpShellHtml(files, entry.path), {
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

  return new Response(entry.content, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}