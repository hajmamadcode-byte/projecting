import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDevPasswordHash, signDevToken, setDevCookie } from "@/lib/dev-auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { z } from "zod";

const schema = z.object({
  password: z.string().min(1).max(200),
});

/** POST /api/dev/login — ورود به بخش دانلود توسعه‌دهنده با رمز قوی */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "dev-login", 5, 15 * 60_000);
  if (blocked) return blocked;

  const expectedHash = getDevPasswordHash();
  if (!expectedHash) {
    return NextResponse.json({ error: "رمز دسترسی تنظیم نشده است." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "رمز عبور الزامی است." }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.password, expectedHash);
  if (!ok) {
    return NextResponse.json({ error: "رمز عبور اشتباه است." }, { status: 401 });
  }

  const token = await signDevToken();
  await setDevCookie(token);
  return NextResponse.json({ ok: true });
}
