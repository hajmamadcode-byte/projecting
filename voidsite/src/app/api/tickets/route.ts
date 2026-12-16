import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { ticketCreateSchema } from "@/lib/validation";
import { validateImageDataUrl, MAX_ACTIVE_TICKETS, ACTIVE_STATUSES } from "@/lib/upload";

/** GET /api/tickets — تیکت‌های کاربر جاری */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  const tickets = await prisma.ticket.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      replies: { orderBy: { createdAt: "desc" }, take: 1, select: { message: true, createdAt: true } },
      _count: { select: { replies: true } },
    },
  });
  const activeCount = tickets.filter((t) => ACTIVE_STATUSES.includes(t.status as never)).length;
  return NextResponse.json({ tickets, activeCount, maxActive: MAX_ACTIVE_TICKETS });
}

/** POST /api/tickets — ثبت تیکت جدید (حداکثر ۳ تیکت فعال) */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "ticket-create", 10, 60 * 60_000);
  if (blocked) return blocked;

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = ticketCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ورودی نامعتبر است." },
      { status: 400 },
    );
  }

  const img = validateImageDataUrl(parsed.data.image);
  if (!img.ok) return NextResponse.json({ error: img.error }, { status: 400 });

  let ticket;
  try {
    // Serializable isolation prevents simultaneous requests from exceeding the active-ticket cap.
    ticket = await prisma.$transaction(async (tx) => {
      const activeCount = await tx.ticket.count({
        where: { userId: user.id, status: { in: [...ACTIVE_STATUSES] } },
      });
      if (activeCount >= MAX_ACTIVE_TICKETS) throw new Error("ACTIVE_TICKET_LIMIT");

      return tx.ticket.create({
        data: {
          subject: parsed.data.subject.trim(),
          userId: user.id,
          replies: {
            create: {
              message: parsed.data.message.trim(),
              image: img.value,
              authorRole: "user",
              userId: user.id,
            },
          },
        },
        include: { replies: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Error && error.message === "ACTIVE_TICKET_LIMIT") {
      return NextResponse.json(
        { error: `حداکثر ${MAX_ACTIVE_TICKETS} تیکت فعال می‌توانید داشته باشید. ابتدا یکی را ببندید.` },
        { status: 400 },
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json(
        { error: "درخواست هم‌زمانی ثبت شد؛ لطفاً دوباره تلاش کنید." },
        { status: 409 },
      );
    }
    throw error;
  }

  return NextResponse.json({ ok: true, ticket });
}
