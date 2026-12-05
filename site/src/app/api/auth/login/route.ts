import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  setSessionCookie,
  signSession,
  isLoginLocked,
  recordLoginFailure,
  clearLoginFailures,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { rateKey } from "@/lib/security";

/** POST /api/auth/login — ورود با ایمیل یا شماره موبایل */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "login", 10, 5 * 60_000);
  if (blocked) return blocked;

  const key = rateKey(request, "login");
  const lock = isLoginLocked(key);
  if (lock.locked) {
    return NextResponse.json(
      { error: "تعداد تلاش‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید." },
      { status: 429, headers: { "Retry-After": String(lock.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." },
      { status: 400 },
    );
  }

  const identifier = parsed.data.identifier.trim();
  const isEmail = identifier.includes("@");
  const normalized = isEmail ? identifier.toLowerCase() : identifier;

  const user = await prisma.user.findFirst({
    where: isEmail ? { email: normalized } : { phone: normalized },
  });

  // پیام خطای یکسان برای جلوگیری از افشای وجود/عدم وجود کاربر
  const invalid = NextResponse.json(
    { error: "ایمیل/شماره موبایل یا رمز عبور اشتباه است." },
    { status: 401 },
  );

  if (!user) return invalid;

  if (user.banned) {
    return NextResponse.json(
      { error: "حساب شما مسدود شده است. با پشتیبانی تماس بگیرید." },
      { status: 403 },
    );
  }

  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    recordLoginFailure(key);
    return invalid;
  }

  clearLoginFailures(key);

  const token = await signSession({
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token);

  return NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}