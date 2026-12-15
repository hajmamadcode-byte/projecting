import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["open", "answered", "closed"]),
});

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/tickets/[id] — باز/بسته کردن تیکت (فقط ادمین) */
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "وضعیت نامعتبر است." }, { status: 400 });
  }

  const ticket = await prisma.ticket.update({
    where: { id },
    data: { status: parsed.data.status, updatedAt: new Date() },
  });
  return NextResponse.json({ ok: true, ticket });
}
