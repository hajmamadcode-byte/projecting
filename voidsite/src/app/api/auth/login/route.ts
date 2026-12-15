import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  signSession,
  setSessionCookie,
  isLoginLocked,
  recordLoginFailure,
  clearLoginFailures,
} from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard, rateKey } from "@/lib/guard";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "login", 10, 15 * 60_000);
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر است." }, { status: 400 });
  }

  const { username, password } = parsed.data;
  const lockKey = `${rateKey(request, "login-lock")}:${username.toLowerCase()}`;
  const lock = isLoginLocked(lockKey);
  if (lock.locked) {
    return NextResponse.json(
      { error: `تعداد تلاش‌های ناموفق زیاد است؛ ${Math.ceil(lock.retryAfter / 60)} دقیقه دیگر تلاش کنید.` },
      { status: 429 },
    );
  }

  const user = await prisma.user.findFirst({
    where: { username: { equals: username.trim(), mode: "insensitive" } },
    select: { id: true, username: true, passwordHash: true, role: true, banned: true },
  });

  if (!user || user.banned || !(await verifyPassword(password, user.passwordHash))) {
    recordLoginFailure(lockKey);
    return NextResponse.json(
      { error: "نام کاربری یا رمز عبور اشتباه است." },
      { status: 401 },
    );
  }

  clearLoginFailures(lockKey);
  await prisma.user.update({
    where: { id: user.id },
    data: { lastSeen: new Date() },
  });

  const token = await signSession({ uid: user.id, username: user.username, role: user.role });
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, username: user.username, role: user.role });
}
