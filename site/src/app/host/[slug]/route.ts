import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /host/[slug] — سرو صفحه HTML میزبانی‌شده */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const page = await prisma.hostedPage.findUnique({ where: { slug } });

  if (!page) {
    const notFound = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>یافت نشد</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:3rem;background:linear-gradient(90deg,#a855f7,#ec4899,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>۴۰۴</h1><p>این صفحه میزبانی‌شده پیدا نشد.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
    return new Response(notFound, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (page.blocked) {
    const blocked = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>مسدود شده</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:3rem;background:linear-gradient(90deg,#ef4444,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>مسدود شده</h1><p>این صفحه توسط مدیر مسدود شده است.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
    return new Response(blocked, {
      status: 403,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (page.videoPending) {
    const pending = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>در انتظار تایید</title><style>body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center;height:100vh;margin:0}.box{text-align:center}h1{font-size:2.5rem;background:linear-gradient(90deg,#f59e0b,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent}a{color:#a855f7}</style></head><body><div class="box"><h1>در انتظار تایید</h1><p>این صفحه دارای ویدیو است و باید توسط مدیر تایید شود.</p><a href="/">بازگشت به آرمان وب</a></div></body></html>`;
    return new Response(pending, {
      status: 403,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // افزایش شمارش بازدید (بدون انتظار)
  prisma.hostedPage
    .update({ where: { id: page.id }, data: { views: { increment: 1 } } })
    .catch(() => undefined);

  return new Response(page.html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // اجازه رندر کامل HTML کاربر (شامل استایل و اسکریپت درون‌خطی)
      "Content-Security-Policy":
        "default-src 'self' data: blob: https: http: 'unsafe-inline' 'unsafe-eval'",
      "X-Content-Type-Options": "nosniff",
      // اجازه پیش‌نمایش در iframe روی همان سایت
      "X-Frame-Options": "SAMEORIGIN",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}