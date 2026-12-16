import { NextRequest } from "next/server";

/**
 * محافظت در برابر CSRF: درخواست‌های تغییردهنده وضعیت باید از همان مبدأ بیایند.
 * کوکی نشست SameSite=Lax است؛ این لایه دوم امنیتی محسوب می‌شود.
 */
export function assertSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  // State-changing browser requests must explicitly identify their origin.
  // Accepting a missing Origin silently weakens the cookie-based CSRF boundary.
  if (!origin || !host) return false;
  try {
    const parsed = new URL(origin);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.host === host;
  } catch {
    return false;
  }
}
