import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPassword, setAdminCookie } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** POST /api/admin/login — ورود به پنل مدیریت با رمز سخت */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const password = (body as { password?: string })?.password ?? "";
  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "رمز عبور اشتباه است." }, { status: 401 });
  }
  await setAdminCookie();
  return NextResponse.json({ ok: true });
}