import { NextResponse, type NextRequest } from "next/server";
import { isPlatformHost } from "@/lib/security";

// Security headers applied to normal app pages. User-published content
// (/b, /host, /vip, /<short>) is excluded from the strict CSP so arbitrary
// HTML/PHP projects keep working; those routes set their own CSP.
const APP_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'self' https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const BASE_HEADERS: [string, string][] = [
  ["X-Content-Type-Options", "nosniff"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["X-DNS-Prefetch-Control", "off"],
  ["Cross-Origin-Opener-Policy", "same-origin"],
  ["Cross-Origin-Resource-Policy", "same-origin"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"],
];

const USER_CONTENT_PREFIXES = ["/b/", "/host/", "/vip/"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") ?? request.nextUrl.host).toLowerCase();

  // A custom domain (not part of the platform) serves the VIP project that
  // registered it. Rewrite to the /vip resolver, which looks the host up.
  if (!isPlatformHost(host) && !pathname.startsWith("/api/") && !pathname.startsWith("/php/")) {
    const url = request.nextUrl.clone();
    url.pathname = `/vip/${encodeURIComponent(host)}`;
    url.search = "";
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  }

  const response = NextResponse.next();
  for (const [k, v] of BASE_HEADERS) response.headers.set(k, v);

  // Treat a single top-level segment as user content (short links like /cybera)
  // unless it is a known app route.
  const segments = pathname.split("/").filter(Boolean);
  const isUserContent =
    USER_CONTENT_PREFIXES.some((p) => pathname.startsWith(p)) ||
    (segments.length === 1 && !APP_SEGMENTS.has(segments[0]));

  if (!isUserContent) {
    response.headers.set("Content-Security-Policy", APP_CSP);
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
  }

  const proto = request.headers.get("x-forwarded-proto");
  if (process.env.NODE_ENV === "production" && proto !== "http") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }

  return response;
}

const APP_SEGMENTS = new Set([
  "about",
  "app",
  "builder",
  "create",
  "dashboard",
  "host",
  "legal",
  "login",
  "php",
  "playground",
  "python",
  "register",
  "vip",
  "b",
  "api",
]);

export const config = {
  matcher: [
    // Run on everything except Next internals, the browser PHP runtime and
    // static assets.
    "/((?!_next/static|_next/image|favicon.ico|php/|assets/).*)",
  ],
};