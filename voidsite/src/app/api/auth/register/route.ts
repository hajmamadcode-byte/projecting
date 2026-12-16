import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, signSession, setSessionCookie } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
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
  let user;
  try {
    user = await prisma.user.create({
      data: { username, email: cleanEmail, passwordHash },
      select: { id: true, username: true, role: true },
    });
  } catch (error) {
    // The unique constraint is the final authority when two registrations race.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "این نام کاربری (یا ایمیل) قبلاً ثبت شده است." },
        { status: 409 },
      );
    }
    throw error;
  }

  const token = await signSession({ uid: user.id, username: user.username, role: user.role });
  await setSessionCookie(token);
  return NextResponse.json({ ok: true, username: user.username });
}
