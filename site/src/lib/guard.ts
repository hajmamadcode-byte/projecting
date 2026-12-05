import { NextResponse, type NextRequest } from "next/server";
import { rateKey, rateLimit } from "@/lib/security";

/**
 * Returns a 429 response when the caller has exceeded the limit, otherwise null.
 * Usage: `const blocked = guard(request, "login", 8, 60_000); if (blocked) return blocked;`
 */
export function guard(
  request: NextRequest,
  scope: string,
  limit: number,
  windowMs: number,
): NextResponse | null {
  const result = rateLimit(rateKey(request, scope), limit, windowMs);
  if (result.ok) return null;
  return NextResponse.json(
    { error: "تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید." },
    { status: 429, headers: { "Retry-After": String(result.retryAfter) } },
  );
}