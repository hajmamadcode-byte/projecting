import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";

/** GET /api/profile — دریافت پروفایل کاربر جاری */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }
  // ثبت آخرین مشاهده برای محاسبه کاربران فعال
  await prisma.user.update({
    where: { id: user.id },
    data: { lastSeen: new Date() },
  });
  return NextResponse.json({ user });
}

/** PATCH /api/profile — ویرایش پروفایل */
export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }

  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." },
      { status: 400 },
    );
  }

  const updated = await prisma.user.update({
    where: { id: current.id },
    data: {
      name: parsed.data.name.trim(),
      bio: parsed.data.bio ?? "",
      avatar: parsed.data.avatar || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      bio: true,
      role: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ok: true, user: updated });
}