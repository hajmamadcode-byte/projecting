import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  setSessionCookie,
  signSession,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";

/** POST /api/auth/login — ورود با ایمیل یا شماره موبایل */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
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
  if (!ok) return invalid;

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