import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { replySchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";

/** POST /api/tickets/[id]/reply — ارسال پاسخ به تیکت */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const { id } = await params;
  const admin = await isAdmin();
  const user = await getCurrentUser();
  if (!admin && !user) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) return NextResponse.json({ error: "تیکت یافت نشد." }, { status: 404 });
  if (!admin && ticket.userId !== user!.id) {
    return NextResponse.json({ error: "اجازه ندارید." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const parsed = replySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "نامعتبر" }, { status: 400 });
  }

  const reply = await prisma.ticketReply.create({
    data: {
      message: parsed.data.message.trim(),
      authorName: admin
        ? (parsed.data.authorName?.trim() || "مدیر پشتیبانی")
        : user!.name,
      authorRole: admin ? "admin" : "user",
      ticketId: id,
    },
  });

  await prisma.ticket.update({
    where: { id },
    data: { status: admin ? "answered" : "open", updatedAt: new Date() },
  });

  return NextResponse.json({ ok: true, reply }, { status: 201 });
}