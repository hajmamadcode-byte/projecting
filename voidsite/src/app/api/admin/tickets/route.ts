import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["open", "answered", "closed"]),
});

/** GET /api/admin/tickets — همه تیکت‌ها برای پنل مدیریت */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const tickets = await prisma.ticket.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      user: { select: { username: true } },
      _count: { select: { replies: true } },
    },
  });
  return NextResponse.json({ tickets });
}
