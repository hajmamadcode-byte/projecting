import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { ticketReplySchema } from "@/lib/validation";
import { validateImageDataUrl } from "@/lib/upload";

type Params = { params: Promise<{ id: string }> };

async function loadTicket(id: string) {
  return prisma.ticket.findUnique({
    where: { id },
    include: {
      user: { select: { username: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { username: true } } },
      },
    },
  });
}

/** GET /api/tickets/[id] — جزئیات تیکت (مالک یا ادمین) */
export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  const ticket = await loadTicket(id);
  if (!ticket) return NextResponse.json({ error: "تیکت یافت نشد." }, { status: 404 });
  if (ticket.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "دسترسی ندارید." }, { status: 403 });
  }
  return NextResponse.json({ ticket });
}

/** POST /api/tickets/[id] — ارسال پاسخ در چت تیکت */
export async function POST(request: NextRequest, { params }: Params) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "ticket-reply", 30, 60 * 60_000);
  if (blocked) return blocked;

  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = ticketReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ورودی نامعتبر است." },
      { status: 400 },
    );
  }

  const img = validateImageDataUrl(parsed.data.image);
  if (!img.ok) return NextResponse.json({ error: img.error }, { status: 400 });

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true },
  });
  if (!ticket) return NextResponse.json({ error: "تیکت یافت نشد." }, { status: 404 });

  const admin = user.role === "admin";
  if (ticket.userId !== user.id && !admin) {
    return NextResponse.json({ error: "دسترسی ندارید." }, { status: 403 });
  }
  if (ticket.status === "closed" && !admin) {
    return NextResponse.json(
      { error: "این تیکت بسته شده است و امکان ارسال پیام ندارید." },
      { status: 400 },
    );
  }

  const authorRole = admin ? "admin" : "user";
  const reply = await prisma.ticketReply.create({
    data: {
      message: parsed.data.message.trim(),
      image: img.value,
      authorRole,
      userId: user.id,
      ticketId: id,
    },
  });

  await prisma.ticket.update({
    where: { id },
    data: {
      updatedAt: new Date(),
      // پاسخ ادمین تیکت را answered می‌کند؛ پاسخ کاربر دوباره open می‌شود
      status: admin ? "answered" : "open",
    },
  });
  void isAdmin;

  return NextResponse.json({ ok: true, reply });
}
