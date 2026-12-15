import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signSession, setSessionCookie } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard, rateKey } from "@/lib/guard";
import { registerSchema } from "@/lib/validation";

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
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ورودی نامعتبر است." },
      { status: 400 },
    );
  }

  const { username, email, password } = parsed.data;
  const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { equals: username, mode: "insensitive" } },
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
      ],
    },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "این نام کاربری (یا ایمیل) قبلاً ثبت شده است." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { username, email: cleanEmail, passwordHash },
    select: { id: true, username: true, role: true },
  });

  const token = await signSession({ uid: user.id, username: user.username, role: user.role });
  await setSessionCookie(token);
  void rateKey(request, "register");

  return NextResponse.json({ ok: true, username: user.username });
}
