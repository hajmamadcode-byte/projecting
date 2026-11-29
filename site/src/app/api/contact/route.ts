import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { contactSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";

/** POST /api/contact — ارسال پیام تماس (ذخیره در دیتابیس) */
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

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();

  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      userId: user?.id ?? null,
    },
  });

  return NextResponse.json(
    { ok: true, message: "پیام شما با موفقیت ارسال شد. به‌زودی پاسخ می‌دهیم." },
    { status: 201 },
  );
}