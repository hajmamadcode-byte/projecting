import { NextRequest, NextResponse } from "next/server";

/** کلید نرخ بر اساس IP کاربر */
export function rateKey(request: NextRequest, scope: string): string {
  const fwd = request.headers.get("x-forwarded-for") ?? "";
  const ip = fwd.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return `${scope}:${ip}`;
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/** محدودیت نرخ در حافظه (برای هر اینستنس سرورلس کافی است) */
export function guard(
  request: NextRequest,
  scope: string,
  limit: number,
  windowMs: number,
): NextResponse | null {
  const key = rateKey(request, scope);
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return NextResponse.json(
      { error: "درخواست‌های زیادی ارسال شده است؛ لطفاً چند دقیقه دیگر تلاش کنید." },
      { status: 429 },
    );
  }
  return null;
}
