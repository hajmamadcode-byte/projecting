import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** PATCH /api/tickets/[id] — بستن/بازکردن تیکت (فقط ادمین) */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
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
    body = {};
  }
  const status = (body as { status?: string })?.status === "closed" ? "closed" : "open";
  const updated = await prisma.ticket.update({
    where: { id },
    data: { status, updatedAt: new Date() },
  });
  return NextResponse.json({ ok: true, ticket: updated });
}