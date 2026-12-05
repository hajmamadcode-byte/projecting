import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, signSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";

/** POST /api/auth/register — ثبت‌نام کاربر جدید */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "register", 5, 60 * 60_000);
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." },
      { status: 400 },
    );
  }

  const { name, email, phone, password } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone ? phone.trim() : null;

  // بررسی تکراری نبودن ایمیل/شماره
  const exists = await prisma.user.findFirst({
    where: {
      OR: [
        { email: normalizedEmail },
        ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
      ],
    },
    select: { email: true, phone: true },
  });

  if (exists) {
    return NextResponse.json(
      { error: "این ایمیل یا شماره موبایل قبلاً ثبت شده است." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash,
    },
    select: { id: true, name: true, email: true, role: true },
  });

  const token = await signSession({
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, user }, { status: 201 });
}