import { NextResponse, type NextRequest } from "next/server";

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const HEADERS: [string, string][] = [
  ["X-Content-Type-Options", "nosniff"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["X-DNS-Prefetch-Control", "off"],
  ["Cross-Origin-Opener-Policy", "same-origin"],
  ["Cross-Origin-Resource-Policy", "same-origin"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"],
  ["X-Frame-Options", "SAMEORIGIN"],
  ["Content-Security-Policy", CSP],
];

/** حالت آفلاین موقت: وقتی SITE_OFFLINE=true باشد کل سایت به‌جز بخش توسعه‌دهنده (/dev) از کار می‌افتد */
const OFFLINE = process.env.SITE_OFFLINE === "true";

const OFFLINE_HTML = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>وید استار امسی | به‌زودی برمی‌گردیم</title>
<meta name="robots" content="noindex, nofollow">
<style>
  *{margin:0;box-sizing:border-box}
  body{min-height:100vh;display:grid;place-items:center;background:#0a0b10;color:#eceef4;font-family:system-ui,Tahoma,sans-serif;padding:24px;text-align:center}
  .box{max-width:480px}
  .logo{width:72px;height:72px;margin:0 auto 20px;border-radius:20px;background:linear-gradient(135deg,#8b5cf6,#6366f1);display:grid;place-items:center;font-size:32px;color:#fff}
  h1{font-size:26px;margin-bottom:12px}
  p{color:#9a9db0;line-height:1.9;font-size:15px}
  .badge{display:inline-block;margin-top:18px;padding:8px 18px;border-radius:999px;border:1px solid #2a2b38;background:rgba(255,255,255,.04);color:#b7b9c9;font-size:13px}
</style>
</head>
<body>
  <div class="box">
    <div class="logo">✦</div>
    <h1>وید استار امسی</h1>
    <p>سایت در حال به‌روزرسانی فنی است و موقتاً در دسترس نیست.<br>به‌زودی برمی‌گردیم.</p>
    <span class="badge">VoidStarMc — در دست تعمیر</span>
  </div>
</body>
</html>`;

function isDevPath(pathname: string): boolean {
  return (
    pathname === "/dev" ||
    pathname.startsWith("/dev/") ||
    pathname.startsWith("/api/dev/") ||
    pathname === "/icon.svg" ||
    pathname === "/robots.txt"
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (OFFLINE && !isDevPath(pathname)) {
    const res = new NextResponse(OFFLINE_HTML, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Retry-After": "3600",
      },
    });
    for (const [k, v] of HEADERS) res.headers.set(k, v);
    return res;
  }

  const response = NextResponse.next();
  for (const [k, v] of HEADERS) response.headers.set(k, v);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|.well-known/).*)",
  ],
};
