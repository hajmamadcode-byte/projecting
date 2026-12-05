import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { ticketSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";

/** GET /api/tickets — لیست تیکت‌ها (کاربر: خودش، ادمین: همه) */
export async function GET() {
  const admin = await isAdmin();
  if (admin) {
    const tickets = await prisma.ticket.findMany({
      include: { replies: true, user: { select: { name: true, email: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ tickets, admin: true });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  const tickets = await prisma.ticket.findMany({
    where: { userId: user.id },
    include: { replies: true },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ tickets, admin: false });
}

/** POST /api/tickets — ساخت تیکت جدید توسط کاربر */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "ticket", 10, 60 * 60_000);
  if (blocked) return blocked;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "نامعتبر" }, { status: 400 });
  }

  const ticket = await prisma.ticket.create({
    data: {
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      category: parsed.data.category,
      image: parsed.data.image && parsed.data.image !== "" ? parsed.data.image : null,
      userId: user.id,
    },
  });
  return NextResponse.json({ ok: true, ticket }, { status: 201 });
}