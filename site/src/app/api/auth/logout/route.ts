import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** POST /api/auth/logout — خروج امن و حذف کوکی نشست */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}