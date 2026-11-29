import { NextRequest } from "next/server";

/**
 * محافظت در برابر CSRF:
 * درخواست‌های تغییردهنده وضعیت باید از همان مبدأ (Origin) بیایند.
 * چون کوکی نشست SameSite=Lax است، این لایه دوم امنیتی محسوب می‌شود.
 */
export function assertSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // درخواست‌های بدون Origin (مثل curl) مجاز
  try {
    const originHost = new URL(origin).host;
    return originHost === request.headers.get("host");
  } catch {
    return false;
  }
}