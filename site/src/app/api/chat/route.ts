import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** GET /api/chat?with=<userId> — گفتگو با کاربر خاص */
export async function GET(request: NextRequest) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  const withId = request.nextUrl.searchParams.get("with");
  if (!withId) return NextResponse.json({ messages: [] });

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { fromUserId: me.id, toUserId: withId },
        { fromUserId: withId, toUserId: me.id },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: 500,
  });
  return NextResponse.json({ messages, meId: me.id });
}

/** POST /api/chat — ارسال پیام */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const { toUserId, text } = (body ?? {}) as { toUserId?: string; text?: string };
  if (!toUserId || !text?.trim()) {
    return NextResponse.json({ error: "متن یا گیرنده نامعتبر است." }, { status: 400 });
  }
  if (toUserId === me.id) {
    return NextResponse.json({ error: "نمی‌توانید به خودتان پیام بدهید." }, { status: 400 });
  }
  const to = await prisma.user.findUnique({ where: { id: toUserId }, select: { id: true } });
  if (!to) return NextResponse.json({ error: "کاربر یافت نشد." }, { status: 404 });

  const message = await prisma.message.create({
    data: { text: text.trim().slice(0, 4000), fromUserId: me.id, toUserId },
  });
  return NextResponse.json({ ok: true, message }, { status: 201 });
}